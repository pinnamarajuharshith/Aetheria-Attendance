$sizes = @("mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi")
foreach ($size in $sizes) {
    $dir = "android_app\app\src\main\res\mipmap-$size"
    if (!(Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    Copy-Item -Path "assets\icon-only.png" -Destination "$dir\ic_launcher.png" -Force
    Copy-Item -Path "assets\icon-only.png" -Destination "$dir\ic_launcher_round.png" -Force
}
Remove-Item "android_app\app\src\main\res\mipmap-anydpi-v26\ic_launcher.xml" -Force -ErrorAction SilentlyContinue
Remove-Item "android_app\app\src\main\res\mipmap-anydpi-v26\ic_launcher_round.xml" -Force -ErrorAction SilentlyContinue
