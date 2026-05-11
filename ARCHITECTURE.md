# Pencil — Architecture

## 기술 스택

| 레이어 | 기술 |
|---|---|
| 런타임 | Electron 33 |
| UI | React 18 + TypeScript |
| 번들러 | Vite (electron-vite) |
| 캔버스 | Fabric.js 6 |
| 로컬 서버 | Express 4 + Socket.IO 4 |
| 설정 | electron-store (JSON) |
| 빌드 | electron-builder |

## 프로세스 구조

```
┌──────────────────────────────────────────────────┐
│  Main Process                                    │
│  ├── windowManager    (투명 오버레이 창)           │
│  ├── shortcutManager  (글로벌 단축키)              │
│  ├── trayManager      (시스템 트레이)              │
│  ├── settingsStore    (설정 저장)                  │
│  └── server/          (Express + Socket.IO)       │
│      ├── index.ts     (서버 초기화, 브로드캐스트)    │
│      ├── networkUtils (LAN IP 탐지)               │
│      └── viewer.html  (뷰어 페이지)               │
├──────────────────────────────────────────────────┤
│  Preload (IPC Bridge)                            │
│  contextBridge로 안전한 API 노출                   │
├──────────────────────────────────────────────────┤
│  Renderer (React)                                │
│  ├── App.tsx          (루트, 상태 관리)            │
│  ├── CanvasEngine     (Fabric.js 래퍼)            │
│  ├── Toolbar          (플로팅 도구 모음)            │
│  ├── DimOverlay       (반투명 배경)                │
│  ├── SpotlightOverlay (원형 강조)                  │
│  └── useCommandStack  (undo/redo)                │
└──────────────────────────────────────────────────┘
```

## IPC 채널

| 채널 | 방향 | 용도 |
|---|---|---|
| `toggle-click-through` | renderer → main | 클릭 통과 토글 |
| `click-through-status` | main → renderer | 상태 알림 |
| `clear-all` | main → renderer | 전체 지우기 |
| `toggle-toolbar` | main → renderer | 툴바 토글 |
| `toggle-dim` | main → renderer | 딤 토글 |
| `toggle-spotlight` | main → renderer | 스포트라이트 토글 |
| `canvas-state-update` | renderer → main | 뷰어 동기화 |
| `get-settings` / `set-settings` | 양방향 | 설정 |
| `get-server-url` | main → renderer | URL 표시 |

## 뷰어 동기화 프로토콜

1. 뷰어 접속 → 현재 전체 Canvas JSON 전송
2. 발표자 판서 변경 → `object:added/modified/removed` 이벤트
3. 변경 시 전체 JSON 브로드캐스트 (v1)
4. 뷰어는 `loadFromJSON()`으로 렌더링
5. 향후 최적화: JSON diff/patch 단위 전송

## Undo/Redo

- Canvas JSON 스냅샷 기반 command stack
- 최대 50개 이력 보관
- 새 액션 수행 시 redo stack 클리어

## 확장 포인트

- **뷰어 판서 참여**: Socket.IO 양방향 이벤트 추가
- **멀티 모니터**: `screen.getAllDisplays()`로 모니터별 창 생성
- **네이티브 블러**: OS별 네이티브 모듈 (vibrancy) 연동
- **OBS 연동**: Display Capture 모드로 오버레이 포함 캡처
