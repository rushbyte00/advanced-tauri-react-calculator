; Inno Setup script for SuperCalc Ultra.
; Build the app first:  npm run app:build
; Then compile:         "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" installer\supercalc-ultra.iss
;
; The compiled setup is written to installer\output\.

#define MyAppName "SuperCalc Ultra"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "SuperCalc Ultra"
#define MyAppExeName "SuperCalc Ultra.exe"
#define MyAppId "{{3F4B1A62-8C5D-4E71-9B0A-6D2F5C7E1A48}"

[Setup]
AppId={#MyAppId}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} {#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppComments=A precision calculator with standard, scientific, programmer, converter, graphing and matrix modes.
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
UninstallDisplayIcon={app}\{#MyAppExeName}
UninstallDisplayName={#MyAppName}
SetupIconFile=..\build\icon.ico
WizardImageFile=..\build\wizard-large.bmp
WizardSmallImageFile=..\build\wizard-small.bmp
WizardImageStretch=yes
OutputDir=output
OutputBaseFilename=SuperCalc-Ultra-Setup-{#MyAppVersion}
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
PrivilegesRequired=admin
CloseApplications=yes
RestartApplications=no
DisableProgramGroupPage=yes
VersionInfoVersion={#MyAppVersion}.0
VersionInfoCompany={#MyAppPublisher}
VersionInfoDescription={#MyAppName} Setup
VersionInfoProductName={#MyAppName}
VersionInfoProductVersion={#MyAppVersion}

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
; The whole Electron build: exe, DLLs, locales and resources\app.asar.
Source: "..\release\win-unpacked\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#StringChange(MyAppName, '&', '&&')}}"; Flags: nowait postinstall skipifsilent
