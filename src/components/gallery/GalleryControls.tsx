/**
 * GalleryControls
 * 1인칭 갤러리 컨트롤
 * - WASD / 방향키 이동
 * - 화면 중앙 레이캐스트로 작품 감지
 * - E 키로 작품 감상 모드 진입
 */

import { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import * as THREE from "three";
import { MOVE_BOUNDS, DOOR_ZONE, CAMERA_INITIAL, TABLE_VIEWPOINT } from "./constants";
import type { Viewpoint } from "../../utils/slotMapper";

type RipplePos = { x: number; z: number };

const MOVE_SPEED = 4.5;
const EYE_HEIGHT = 1.7;
const MAX_INTERACT_DIST = 8;

interface Props {
  onLockChange: (locked: boolean) => void;
  onLookingAt: (id: string | null) => void;
  onInteract: (artworkId: string) => void;
  onOpenGuestbook: () => void;
  onEnterMediaRoom: () => void;
  onNearDoor: (near: boolean) => void;
  onFloorClick: (pos: RipplePos) => void;
  artworkIdx: number;
  viewpoints: Viewpoint[];
  tableView: boolean;
}

export default function GalleryControls({
  onLockChange,
  onLookingAt,
  onInteract,
  onOpenGuestbook,
  onEnterMediaRoom,
  onNearDoor,
  onFloorClick,
  artworkIdx,
  viewpoints,
  tableView,
}: Props) {
  const { camera, scene } = useThree();
  const cameraRef = useRef(camera);
  useEffect(() => { cameraRef.current = camera; }, [camera]);
  const sceneRef = useRef(scene);
  useEffect(() => { sceneRef.current = scene; }, [scene]);
  const tableViewRef = useRef(tableView);
  useEffect(() => { tableViewRef.current = tableView; }, [tableView]);
  const artworkIdxRef = useRef(artworkIdx);
  useEffect(() => { artworkIdxRef.current = artworkIdx; }, [artworkIdx]);
  const pcDestRef = useRef<THREE.Vector3 | null>(null);
  const clickRaycaster = useRef(new THREE.Raycaster());

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);
  const keys = useRef<Record<string, boolean>>({});

  // 뷰포인트 애니메이션
  const vpAnim = useRef<{
    startPos: THREE.Vector3; startQuat: THREE.Quaternion;
    targetPos: THREE.Vector3; targetQuat: THREE.Quaternion;
    elapsed: number; duration: number;
  } | null>(null);

  const isFirstMount = useRef(true);
  useEffect(() => {
    if (isFirstMount.current) { isFirstMount.current = false; return; }

    if (artworkIdx >= 0 && document.pointerLockElement) document.exitPointerLock();

    const cam = cameraRef.current;
    const startPos = cam.position.clone();
    const startQuat = cam.quaternion.clone();
    const makeQuat = (pos: THREE.Vector3, lookAt: THREE.Vector3) => {
      const m = new THREE.Matrix4();
      m.lookAt(pos, lookAt, new THREE.Vector3(0, 1, 0));
      return new THREE.Quaternion().setFromRotationMatrix(m);
    };

    if (artworkIdx === -1) {
      const targetPos = new THREE.Vector3(...CAMERA_INITIAL.position);
      vpAnim.current = { startPos, startQuat, targetPos,
        targetQuat: makeQuat(targetPos, new THREE.Vector3(0, 1.7, -1)),
        elapsed: 0, duration: 1.8 };
      return;
    }
    const vp = viewpoints[artworkIdx];
    if (!vp) return;
    const targetPos = new THREE.Vector3(...vp.position);
    vpAnim.current = { startPos, startQuat, targetPos,
      targetQuat: makeQuat(targetPos, new THREE.Vector3(...vp.lookAt)),
      elapsed: 0, duration: 1.8 };
  }, [artworkIdx]);

  // 테이블 뷰 카메라 애니메이션
  const tableViewPrev = useRef(false);
  useEffect(() => {
    if (tableViewPrev.current === tableView) return;
    tableViewPrev.current = tableView;
    if (tableView && document.pointerLockElement) document.exitPointerLock();
    const cam = cameraRef.current;
    const startPos = cam.position.clone();
    const startQuat = cam.quaternion.clone();
    const makeQuat = (pos: THREE.Vector3, lookAt: THREE.Vector3) => {
      const m = new THREE.Matrix4();
      m.lookAt(pos, lookAt, new THREE.Vector3(0, 1, 0));
      return new THREE.Quaternion().setFromRotationMatrix(m);
    };
    if (tableView) {
      const targetPos = new THREE.Vector3(...TABLE_VIEWPOINT.position);
      vpAnim.current = { startPos, startQuat, targetPos,
        targetQuat: makeQuat(targetPos, new THREE.Vector3(...TABLE_VIEWPOINT.lookAt)),
        elapsed: 0, duration: 1.6 };
    } else {
      const targetPos = new THREE.Vector3(...CAMERA_INITIAL.position);
      vpAnim.current = { startPos, startQuat, targetPos,
        targetQuat: makeQuat(targetPos, new THREE.Vector3(0, 1.7, -1)),
        elapsed: 0, duration: 1.6 };
    }
  }, [tableView]);

  const lookingAtRef = useRef<string | null>(null);
  /** 문 근처 여부 */
  const nearDoorRef = useRef(false);

  /** 씬 초기화 후 한 번만 작품 메시를 수집 */
  const artworkMeshes = useRef<THREE.Mesh[]>([]);
  const meshScanDone = useRef(false);

  // 키보드 이벤트
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const onUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    return () => {
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    };
  }, []);

  // 포인터 락 상태 변화 감지
  useEffect(() => {
    const handleChange = () => onLockChange(!!document.pointerLockElement);
    document.addEventListener("pointerlockchange", handleChange);
    return () => document.removeEventListener("pointerlockchange", handleChange);
  }, [onLockChange]);

  // 마우스 클릭 — 포인터 락 중 크로스헤어 조준 / 투어 모드 마우스 클릭
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (tableViewRef.current) return;

      // 투어 모드 — 포인터 락 없이 마우스 위치로 작품 클릭
      if (!document.pointerLockElement && artworkIdxRef.current >= 0) {
        const cam = cameraRef.current;
        const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
        const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
        clickRaycaster.current.setFromCamera(new THREE.Vector2(ndcX, ndcY), cam);
        const hits = clickRaycaster.current.intersectObjects(artworkMeshes.current);
        const hit = hits.find((h) => h.object.userData.artworkId);
        if (hit) onInteract(hit.object.userData.artworkId as string);
        return;
      }

      if (!document.pointerLockElement) return;
      if (lookingAtRef.current === "__guestbook__") {
        document.exitPointerLock();
        onOpenGuestbook();
      } else if (lookingAtRef.current) {
        onInteract(lookingAtRef.current);
      } else if (nearDoorRef.current) {
        onEnterMediaRoom();
      } else {
        // 바닥 클릭 → 이동
        const cam = cameraRef.current;
        clickRaycaster.current.setFromCamera(new THREE.Vector2(0, 0), cam);
        const hits = clickRaycaster.current.intersectObjects(sceneRef.current.children, true);
        const floorHit = hits.find(
          (h) => Math.abs(h.point.y) < 0.15
            && !h.object.userData.artworkId
            && !h.object.userData.guestbookId
        );
        if (floorHit) {
          const dest = new THREE.Vector3(
            THREE.MathUtils.clamp(floorHit.point.x, MOVE_BOUNDS.minX, MOVE_BOUNDS.maxX),
            EYE_HEIGHT,
            THREE.MathUtils.clamp(floorHit.point.z, MOVE_BOUNDS.minZ, MOVE_BOUNDS.maxZ),
          );
          pcDestRef.current = dest;
          onFloorClick({ x: floorHit.point.x, z: floorHit.point.z });
        }
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [onInteract, onOpenGuestbook, onEnterMediaRoom, onFloorClick]);

  useFrame(({ scene, raycaster }, delta) => {
    // 작품 + 방명록 책 메시 수집
    const found: THREE.Mesh[] = [];
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && (obj.userData.artworkId || obj.userData.guestbookId)) {
        found.push(obj as THREE.Mesh);
      }
    });
    if (found.length !== artworkMeshes.current.length) {
      artworkMeshes.current = found;
      meshScanDone.current = true;
    } else if (!meshScanDone.current && found.length > 0) {
      artworkMeshes.current = found;
      meshScanDone.current = true;
    }

    // 화면 중앙(0,0)에서 레이캐스트
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.intersectObjects(artworkMeshes.current);
    const hit = hits.find((h) => h.distance < MAX_INTERACT_DIST);
    const hitId = hit?.object.userData.artworkId as string
      ?? (hit?.object.userData.guestbookId ? "__guestbook__" : null);

    // 값이 바뀔 때만 콜백 호출 (불필요한 리렌더 방지)
    if (hitId !== lookingAtRef.current) {
      lookingAtRef.current = hitId;
      onLookingAt(hitId);
    }

    // 문 근처 여부 갱신
    const prevNearDoor = nearDoorRef.current;
    nearDoorRef.current = !lookingAtRef.current &&
      camera.position.x < DOOR_ZONE.triggerX &&
      camera.position.z > DOOR_ZONE.triggerZMin &&
      camera.position.z < DOOR_ZONE.triggerZMax;
    if (nearDoorRef.current !== prevNearDoor) {
      onNearDoor(nearDoorRef.current);
    }

    // 뷰포인트 애니메이션
    if (vpAnim.current) {
      vpAnim.current.elapsed += delta;
      const t = Math.min(vpAnim.current.elapsed / vpAnim.current.duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(vpAnim.current.startPos, vpAnim.current.targetPos, ease);
      camera.quaternion.slerpQuaternions(vpAnim.current.startQuat, vpAnim.current.targetQuat, ease);
      if (t >= 1) vpAnim.current = null;
      camera.position.y = EYE_HEIGHT;
      return;
    }

    // 포인터 락 활성 시에만 이동 처리
    if (!controlsRef.current?.isLocked) return;

    // WASD 누르면 바닥 목적지 취소
    if (Object.values(keys.current).some((v) => v)) pcDestRef.current = null;

    // 바닥 클릭 이동
    if (pcDestRef.current) {
      const diff = pcDestRef.current.clone().sub(camera.position);
      diff.y = 0;
      if (diff.length() < 0.08) {
        pcDestRef.current = null;
      } else {
        const step = Math.min(diff.length(), 2.5 * delta);
        camera.position.addScaledVector(diff.normalize(), step);
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, MOVE_BOUNDS.minX, MOVE_BOUNDS.maxX);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, MOVE_BOUNDS.minZ, MOVE_BOUNDS.maxZ);
        camera.position.y = EYE_HEIGHT;
        return;
      }
    }

    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    // 오른쪽 벡터 — forward × up = right (+X 방향)
    const right = new THREE.Vector3();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0));

    if (keys.current["KeyW"] || keys.current["ArrowUp"])
      camera.position.addScaledVector(forward, MOVE_SPEED * 0.016);
    if (keys.current["KeyS"] || keys.current["ArrowDown"])
      camera.position.addScaledVector(forward, -MOVE_SPEED * 0.016);
    if (keys.current["KeyA"] || keys.current["ArrowLeft"])
      camera.position.addScaledVector(right, -MOVE_SPEED * 0.016);
    if (keys.current["KeyD"] || keys.current["ArrowRight"])
      camera.position.addScaledVector(right, MOVE_SPEED * 0.016);

    camera.position.x = THREE.MathUtils.clamp(
      camera.position.x,
      MOVE_BOUNDS.minX,
      MOVE_BOUNDS.maxX
    );
    camera.position.z = THREE.MathUtils.clamp(
      camera.position.z,
      MOVE_BOUNDS.minZ,
      MOVE_BOUNDS.maxZ
    );
    camera.position.y = EYE_HEIGHT;
  });

  // 투어 모드 또는 테이블 뷰에서는 포인터 락 비활성
  return artworkIdx < 0 && !tableView ? <PointerLockControls ref={controlsRef} /> : null;
}
