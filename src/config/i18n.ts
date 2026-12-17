export type Language = 'vi' | 'en';

export interface Translations {
  virtualLabBadge: string;
  tagline: string;
  enterLabBtn: string;
  landingHint: string;
  loadingModel: string;
  connecting: string;
  retryLoad: string;
  loadError: string;
  hudSubtitle: string;
  tipHelp: string;
  tipRespawn: string;
  tipSettings: string;
  tipFullscreen: string;
  tipDebug: string;
  tipMenu: string;
  tipLang: string;
  lockPromptNormal: string;
  lockPromptDebug: string;
  quickControlsLabel: string;
  quickControlsMove: string;
  quickControlsSprint: string;
  quickControlsLook: string;
  quickControlsRespawn: string;
  quickControlsHelp: string;
  quickControlsMenu: string;
  doorOpenPrompt: string;
  doorClosePrompt: string;
  doorAutoCloseNote: string;
  toastRespawn: string;
  toastCopiedJson: string;
  toastLoggedJson: string;
  toastDoorOpened: string;
  toastDoorClosed: string;
  debugFooter: string;
  helpTitle: string;
  helpMove: string;
  helpLook: string;
  helpSprint: string;
  helpInteract: string;
  helpRespawn: string;
  helpToggleHelp: string;
  helpMenu: string;
  helpDebug: string;
  helpCopyJson: string;
  resumeBtn: string;
  menuTitle: string;
  settingsTitle: string;
  speedLabel: string;
  sensitivityLabel: string;
  eyeHeightLabel: string;
  qualityLabel: string;
  languageLabel: string;
  qualityLow: string;
  qualityMedium: string;
  qualityHigh: string;
  resetDefaults: string;
  backBtn: string;
  openSettingsBtn: string;
  respawnBtn: string;
  exitLandingBtn: string;
  webglUnsupportedTitle: string;
  webglUnsupportedDesc: string;
  webglLostTitle: string;
  webglLostDesc: string;
  reloadPage: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  vi: {
    virtualLabBadge: 'Mechatronics Virtual Lab · Phòng Lab Ảo',
    tagline: 'Khám phá không gian nghiên cứu, thiết kế, mô phỏng và các dự án cơ điện tử.',
    enterLabBtn: 'ENTER LAB – BƯỚC VÀO LAB',
    landingHint: 'WASD di chuyển · Chuột xoay góc nhìn · E mở cửa · H hướng dẫn · ESC menu',
    loadingModel: 'Đang tải mô hình phòng Lab 3D...',
    connecting: 'Đang kết nối...',
    retryLoad: 'Thử tải lại mô hình',
    loadError:
      'Không thể tải mô hình phòng Lab (/models/lab.glb). Vui lòng kiểm tra kết nối hoặc thử tải lại.',
    hudSubtitle: 'PHÒNG LAB CƠ ĐIỆN TỬ · 97 m²',
    tipHelp: 'Hướng dẫn điều khiển (H)',
    tipRespawn: 'Về cửa ra vào (R)',
    tipSettings: 'Cài đặt',
    tipFullscreen: 'Toàn màn hình',
    tipDebug: 'Chế độ Debug (`)',
    tipMenu: 'Menu (ESC)',
    tipLang: 'Đổi ngôn ngữ VI / EN',
    lockPromptNormal: 'Click vào cảnh để khóa chuột và xoay góc nhìn',
    lockPromptDebug: 'Nhấn vào đây để khóa chuột (click vào cảnh để chọn mesh)',
    quickControlsLabel: 'Điều khiển nhanh:',
    quickControlsMove: 'di chuyển',
    quickControlsSprint: 'đi nhanh',
    quickControlsLook: 'xoay góc nhìn',
    quickControlsRespawn: 'về cửa vào',
    quickControlsHelp: 'hướng dẫn',
    quickControlsMenu: 'menu',
    doorOpenPrompt: 'Nhấn E để mở cửa ra vào',
    doorClosePrompt: 'Nhấn E để đóng cửa (tự động đóng sau vài giây)',
    doorAutoCloseNote: 'Cửa tự động đóng',
    toastRespawn: 'Đã quay về cửa ra vào',
    toastCopiedJson: 'Đã copy tọa độ JSON vào clipboard',
    toastLoggedJson: 'Đã in tọa độ JSON ra Console',
    toastDoorOpened: 'Cửa đang mở (sẽ tự động đóng lại)',
    toastDoorClosed: 'Cửa đã đóng',
    debugFooter: 'Phím P: Copy JSON tọa độ · Click bề mặt xem tên mesh · Phím `: Tắt debug',
    helpTitle: 'Hướng dẫn điều khiển',
    helpMove: 'Di chuyển trong phòng Lab',
    helpLook: 'Xoay góc nhìn (click vào cảnh để khóa chuột)',
    helpSprint: 'Đi nhanh hơn',
    helpInteract: 'Mở / đóng cửa ra vào (tự động đóng)',
    helpRespawn: 'Quay về vị trí cửa ra vào',
    helpToggleHelp: 'Bật / tắt bảng hướng dẫn',
    helpMenu: 'Mở menu tạm dừng & cài đặt',
    helpDebug: 'Bật / tắt chế độ Debug (tọa độ & collider)',
    helpCopyJson: 'Copy tọa độ & hướng nhìn dạng JSON',
    resumeBtn: 'Tiếp tục tham quan',
    menuTitle: 'Menu tạm dừng',
    settingsTitle: 'Cài đặt hệ thống',
    speedLabel: 'Tốc độ di chuyển',
    sensitivityLabel: 'Độ nhạy chuột',
    eyeHeightLabel: 'Chiều cao tầm mắt',
    qualityLabel: 'Chất lượng đồ họa',
    languageLabel: 'Ngôn ngữ giao diện',
    qualityLow: 'Thấp',
    qualityMedium: 'Trung bình',
    qualityHigh: 'Cao',
    resetDefaults: 'Khôi phục mặc định',
    backBtn: 'Quay lại',
    openSettingsBtn: 'Cài đặt tốc độ, chuột, ngôn ngữ & đồ họa',
    respawnBtn: 'Về cửa ra vào (R)',
    exitLandingBtn: 'Thoát về màn hình mở đầu',
    webglUnsupportedTitle: 'Trình duyệt chưa hỗ trợ WebGL',
    webglUnsupportedDesc:
      'MECH SIM 3D cần WebGL để hiển thị không gian phòng Lab 3D. Vui lòng bật tăng tốc phần cứng hoặc dùng phiên bản mới của Chrome, Edge hoặc Firefox.',
    webglLostTitle: 'Mất ngữ cảnh đồ họa WebGL',
    webglLostDesc:
      'Trình duyệt đã tạm giải phóng GPU. Hãy tải lại trang để khôi phục phòng Lab 3D.',
    reloadPage: 'Tải lại trang',
  },
  en: {
    virtualLabBadge: 'Mechatronics Virtual Lab',
    tagline:
      'Explore the research, mechanical design, simulation, and mechatronics engineering laboratory.',
    enterLabBtn: 'ENTER LAB – BƯỚC VÀO LAB',
    landingHint: 'WASD to move · Mouse to look · E for door · H for help · ESC for menu',
    loadingModel: 'Loading 3D Laboratory Model...',
    connecting: 'Connecting...',
    retryLoad: 'Retry loading model',
    loadError:
      'Failed to load the 3D Lab model (/models/lab.glb). Please check your connection and try again.',
    hudSubtitle: 'MECHATRONICS LAB · 97 m²',
    tipHelp: 'Controls Help (H)',
    tipRespawn: 'Return to Entrance (R)',
    tipSettings: 'Settings',
    tipFullscreen: 'Fullscreen',
    tipDebug: 'Debug Mode (`)',
    tipMenu: 'Menu (ESC)',
    tipLang: 'Switch Language VI / EN',
    lockPromptNormal: 'Click anywhere on the scene to lock mouse and look around',
    lockPromptDebug: 'Click here to lock mouse (click scene surfaces to pick meshes)',
    quickControlsLabel: 'Quick Controls:',
    quickControlsMove: 'move',
    quickControlsSprint: 'sprint',
    quickControlsLook: 'look',
    quickControlsRespawn: 'entrance',
    quickControlsHelp: 'help',
    quickControlsMenu: 'menu',
    doorOpenPrompt: 'Press E to open entrance door',
    doorClosePrompt: 'Press E to close door (auto-closes shortly)',
    doorAutoCloseNote: 'Auto-closing door',
    toastRespawn: 'Returned to entrance',
    toastCopiedJson: 'Copied coordinate JSON to clipboard',
    toastLoggedJson: 'Logged coordinate JSON to Console',
    toastDoorOpened: 'Entrance door opened (auto-closes automatically)',
    toastDoorClosed: 'Entrance door closed',
    debugFooter: 'Key P: Copy JSON coords · Click surface for mesh name · Key `: Toggle debug',
    helpTitle: 'Controls Guide',
    helpMove: 'Walk around the Lab',
    helpLook: 'Look around (click scene to lock pointer)',
    helpSprint: 'Walk faster',
    helpInteract: 'Open / close entrance door (auto-closing)',
    helpRespawn: 'Return to entrance spawn point',
    helpToggleHelp: 'Toggle controls guide',
    helpMenu: 'Open pause menu & settings',
    helpDebug: 'Toggle Debug mode (coords & colliders)',
    helpCopyJson: 'Copy position & view direction as JSON',
    resumeBtn: 'Resume Tour',
    menuTitle: 'Pause Menu',
    settingsTitle: 'System Settings',
    speedLabel: 'Movement Speed',
    sensitivityLabel: 'Mouse Sensitivity',
    eyeHeightLabel: 'Eye Height',
    qualityLabel: 'Graphics Quality',
    languageLabel: 'Interface Language',
    qualityLow: 'Low',
    qualityMedium: 'Medium',
    qualityHigh: 'High',
    resetDefaults: 'Reset Defaults',
    backBtn: 'Back',
    openSettingsBtn: 'Speed, Mouse, Language & Graphics Settings',
    respawnBtn: 'Return to Entrance (R)',
    exitLandingBtn: 'Exit to Landing Screen',
    webglUnsupportedTitle: 'WebGL Not Supported',
    webglUnsupportedDesc:
      'MECH SIM 3D requires WebGL to render the 3D Laboratory. Please enable hardware acceleration or use an updated Chrome, Edge, or Firefox browser.',
    webglLostTitle: 'WebGL Context Lost',
    webglLostDesc:
      'The browser temporarily released the GPU context. Reload the page to restore the 3D Lab.',
    reloadPage: 'Reload Page',
  },
};
