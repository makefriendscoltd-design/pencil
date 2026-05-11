# Pencil

화면 위에 자유롭게 판서하고, 같은 와이파이에서 실시간으로 공유하는 데스크톱 앱.

## 빠른 시작

```bash
# 의존성 설치
npm install

# 개발 모드 실행
npm run dev

# 프로덕션 빌드
npm run build

# Windows exe 빌드
npm run build:win

# Portable exe 빌드
npm run build:portable
```

## 주요 기능

- ✏️ 전체화면 투명 오버레이에서 자유 판서
- 📐 펜, 형광펜, 직선, 화살표, 사각형, 원, 텍스트
- 🖼 이미지 붙여넣기 (Ctrl+V) + 드래그/리사이즈
- 🌑 딤 오버레이 + 스포트라이트 모드
- 🔄 Undo/Redo (Ctrl+Z / Ctrl+Y)
- 👆 클릭 통과 모드 (Ctrl+Shift+D)
- 📡 로컬 네트워크 실시간 뷰어 (같은 와이파이)
- ⚙️ 설정 자동 저장

## 글로벌 단축키

| 단축키 | 동작 |
|---|---|
| `Ctrl+Shift+D` | 클릭 통과 토글 |
| `Ctrl+Shift+X` | 전체 지우기 |
| `Ctrl+Shift+T` | 툴바 표시/숨김 |
| `Ctrl+Shift+B` | 딤 토글 |
| `Ctrl+Shift+S` | 스포트라이트 토글 |

## 뷰어 접속

앱 실행 후 하단 상태바에 표시되는 URL을 같은 네트워크의 다른 PC 브라우저에서 접속:

```
http://192.168.x.x:38470
```

## 같은 사무실 배포

1. **Portable**: `dist/Pencil-portable.exe`를 공유폴더나 USB로 복사
2. **설치형**: `dist/Pencil-Setup.exe` 배포
3. **뷰어**: 설치 불필요, 발표자 앱 실행 후 브라우저로 접속

## OBS / Zoom 연동 시

- OBS: **디스플레이 캡처** 사용 (윈도우 캡처는 오버레이 미포함)
- Zoom: **전체 화면** 공유 선택
- Google Meet: **전체 화면** 공유 선택

## 기술 스택

Electron 33 · React 18 · TypeScript · Fabric.js 6 · Express · Socket.IO · electron-store
