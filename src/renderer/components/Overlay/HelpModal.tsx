import React from 'react';

interface HelpModalProps {
    isVisible: boolean;
    onClose: () => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ isVisible, onClose }) => {
    if (!isVisible) return null;

    return (
        <div className="help-overlay-backdrop" onClick={onClose}>
            <div className="help-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="help-header">
                    <h2>Pencil 판서 매뉴얼</h2>
                    <button className="help-close-btn" onClick={onClose}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>

                <div className="help-body">
                    <div className="help-section">
                        <h3>단축키 가이드</h3>
                        <div className="help-grid">
                            <div className="help-item">
                                <kbd>Ctrl+Shift+D</kbd>
                                <span>일반 모드 ↔ 판서 모드 전환 (매우 중요)</span>
                            </div>
                            <div className="help-item">
                                <kbd>Ctrl+Shift+X</kbd>
                                <span>판서 전체 삭제</span>
                            </div>
                            <div className="help-item">
                                <kbd>Ctrl+Shift+T</kbd>
                                <span>상단 툴바 표시/숨기기</span>
                            </div>
                            <div className="help-item">
                                <kbd>Ctrl+Shift+B</kbd>
                                <span>배경 딤 (화면 어둡게/블러) 켜기/끄기</span>
                            </div>
                            <div className="help-item">
                                <kbd>Ctrl+Shift+S</kbd>
                                <span>스포트라이트 켜기/끄기</span>
                            </div>
                        </div>
                    </div>

                    <div className="help-section">
                        <h3>판서 모드 단축키 (알파벳 단일 키)</h3>
                        <div className="help-grid">
                            <div className="help-item"><kbd>P</kbd> <span>펜</span></div>
                            <div className="help-item"><kbd>H</kbd> <span>형광펜</span></div>
                            <div className="help-item"><kbd>L</kbd> <span>직선</span></div>
                            <div className="help-item"><kbd>A</kbd> <span>화살표</span></div>
                            <div className="help-item"><kbd>R</kbd> <span>사각형</span></div>
                            <div className="help-item"><kbd>E</kbd> <span>원(타원)</span></div>
                            <div className="help-item"><kbd>T</kbd> <span>텍스트 (클릭 후 타이핑)</span></div>
                            <div className="help-item"><kbd>V</kbd> <span>선택/이동 (그린 객체 이동결과)</span></div>
                            <div className="help-item"><kbd>X</kbd> <span>지우개 (클릭/드래그하여 삭제)</span></div>
                            <div className="help-item"><kbd>Ctrl+Z</kbd> <span>실행취소</span></div>
                            <div className="help-item"><kbd>Ctrl+Y</kbd> <span>다시실행</span></div>
                            <div className="help-item"><kbd>Ctrl+V</kbd> <span>클립보드 이미지 붙여넣기</span></div>
                        </div>
                    </div>

                    <div className="help-section">
                        <h3>기능 설명</h3>
                        <ul className="help-list">
                            <li><strong>뷰어 공유:</strong> 화면 하단의 주소(예: http://192.168.x.x:38470)를 다른 PC 브라우저에 입력하면 화면이 똑같이 보입니다.</li>
                            <li><strong>배경 딤:</strong> 툴바 아이콘을 누르면 어둡게/밝게/블러 효과를 골라 판서를 돋보이게 할 수 있습니다. 팝업 하단에 [끄기/켜기] 버튼이 있습니다.</li>
                            <li><strong>일반 모드:</strong> 마우스 등 모든 PC 조작이 평소처럼 가능합니다. 판서가 필요할 때 <span>Ctrl+Shift+D</span>를 눌러 모드를 전환하세요!</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HelpModal;
