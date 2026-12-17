param(
    [Parameter(Mandatory)] [string] $CaptureManifest,
    [Parameter(Mandatory)] [string] $SourceDirectory,
    [Parameter(Mandatory)] [string] $OutputDirectory
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$manifest = Get-Content -LiteralPath $CaptureManifest -Raw | ConvertFrom-Json
$null = New-Item -ItemType Directory -Path $OutputDirectory -Force
foreach ($entry in $manifest.PSObject.Properties) {
    if ($entry.Name -notmatch '^[a-z0-9-]+$') { throw "Invalid screenshot name" }
    $filename = $entry.Name + '.jpg'
    $outer = $entry.Value.a
    $focus = $entry.Value.b
    $original = [Drawing.Bitmap]::FromFile((Join-Path $SourceDirectory $filename))
    try {
        $scale = $original.Height / $outer.vh
        $left = [int][Math]::Max(0, [Math]::Floor(($outer.x - 6) * $scale))
        $top = [int][Math]::Max(0, [Math]::Floor(($outer.y - 6) * $scale))
        $right = [int][Math]::Min($original.Width, [Math]::Ceiling(($outer.x + $outer.w + 6) * $scale))
        $bottom = [int][Math]::Min($original.Height, [Math]::Ceiling(($outer.y + $outer.h + 6) * $scale))
        $crop = $original.Clone([Drawing.Rectangle]::new($left, $top, ($right - $left), ($bottom - $top)), [Drawing.Imaging.PixelFormat]::Format24bppRgb)
        try {
            $graphics = [Drawing.Graphics]::FromImage($crop)
            $outline = [Drawing.Pen]::new([Drawing.Color]::FromArgb(0, 123, 139), [single](3 * $scale))
            try {
                $x = [single][Math]::Max(2, $focus.x * $scale - $left - 2)
                $y = [single][Math]::Max(2, $focus.y * $scale - $top - 2)
                $width = [single][Math]::Min($crop.Width - $x - 2, $focus.w * $scale + 4)
                $height = [single][Math]::Min($crop.Height - $y - 2, $focus.h * $scale + 4)
                $graphics.DrawRectangle($outline, $x, $y, $width, $height)
            } finally { $outline.Dispose(); $graphics.Dispose() }
            $crop.Save((Join-Path $OutputDirectory $filename), [Drawing.Imaging.ImageFormat]::Jpeg)
        } finally { $crop.Dispose() }
    } finally { $original.Dispose() }
}
