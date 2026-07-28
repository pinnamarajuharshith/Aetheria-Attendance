 = @("mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi")
foreach ( in ) {
     = "android_app\app\src\main\res\mipmap-"
    if (!(Test-Path )) { New-Item -ItemType Directory -Force -Path  }
    Copy-Item -Path "assets\icon-only.png" -Destination "\ic_launcher.png" -Force
    Copy-Item -Path "assets\icon-only.png" -Destination "\ic_launcher_round.png" -Force
}
# Delete the XML vector drawables to ensure Android falls back to the PNGs
if (Test-Path "android_app\app\src\main\res\mipmap-anydpi-v26\ic_launcher.xml") {
    Remove-Item "android_app\app\src\main\res\mipmap-anydpi-v26\ic_launcher.xml" -Force
}
if (Test-Path "android_app\app\src\main\res\mipmap-anydpi-v26\ic_launcher_round.xml") {
    Remove-Item "android_app\app\src\main\res\mipmap-anydpi-v26\ic_launcher_round.xml" -Force
}
