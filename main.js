const { app, BrowserWindow, ipcMain, shell, session } = require('electron');
const fs = require('fs');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1080,
    height: 1920,
    kiosk: true, // 전체화면 모드 (키오스크)
    alwaysOnTop: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // 향후 보안을 위해 preload.js 사용을 권장하지만 초기 테스트용으로 false 설정
    },
  });

  // Next.js 개발 서버 URL 로드
  mainWindow.loadURL('http://localhost:3000');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}


// [인쇄 명령 수신]
ipcMain.on('print-image', (event, base64Data) => {
  // 1. 임시 인쇄용 창 생성 (사용자에게는 보이지 않음)
  let printWin = new BrowserWindow({ show: false });

  // 2. Base64 데이터를 HTML 이미지로 변환하여 로드
  const html = `
    <html>
      <body style="margin:0; padding:0;">
        <img src="${base64Data}" style="width:100vw; height:100vh; object-fit:contain;" />
      </body>
    </html>
  `;
  
  printWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);

  printWin.webContents.on('did-finish-load', () => {
    // 3. HiTi 525L 프린터로 자동 인쇄 실행
    printWin.webContents.print({
      silent: true,            // 인쇄 팝업 없이 즉시 실행
      deviceName: 'HiTi 525L', // 프린터 이름 (드라이버 설정과 일치해야 함)
      printBackground: true,
      margins: { marginType: 'none' }, // 여백 제거
      pageSize: { width: 101600, height: 152400 } // 4x6 인치 규격 (단위: 미크론)
    }, (success, failureReason) => {
      if (!success) console.error('인쇄 실패:', failureReason);
      printWin.close(); // 인쇄 후 임시 창 닫기
    });
  });
});

app.whenReady().then(() => {
  // 1. 미디어(카메라, 마이크) 권한 요청 자동 허용
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === 'media') {
      callback(true); 
    } else {
      callback(false);
    }
  });

  // 2. 미디어 장치 접근 허용 (선택적)
  session.defaultSession.setPermissionCheckHandler((webContents, permission, requestingOrigin, details) => {
    if (permission === 'media') {
      return true;
    }
    return false;
  });
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});