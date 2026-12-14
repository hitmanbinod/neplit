# Render assets/icon.svg into the PNG sizes the PWA manifest needs.
#
# The SVG is parsed (viewBox, keycap rect, colours, text, font list) and the
# same composition is rasterised with WPF/DirectWrite, so the Devanagari glyph
# is shaped correctly without any network access or extra dependencies.
#
#   powershell -NoProfile -STA -File tools\make-icons.ps1
#
# Writes assets/icon-192.png and assets/icon-512.png.

param(
  [string]$SvgPath = (Join-Path $PSScriptRoot '..\assets\icon.svg'),
  [string]$OutDir  = (Join-Path $PSScriptRoot '..\assets'),
  [int[]]$Sizes    = @(192, 512)
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase

$SvgPath = [IO.Path]::GetFullPath($SvgPath)
$OutDir = [IO.Path]::GetFullPath($OutDir)
[xml]$doc = Get-Content -Raw -Encoding UTF8 -LiteralPath $SvgPath
$icon = $doc.DocumentElement

$vb = ($icon.GetAttribute('viewBox') -split '[\s,]+') | Where-Object { $_ -ne '' }
if ($vb.Count -ne 4) { throw "icon.svg: expected a four-number viewBox" }
$vbW = [double]$vb[2]
$vbH = [double]$vb[3]

$rect = $icon.SelectSingleNode("*[local-name()='rect']")
$text = $icon.SelectSingleNode("*[local-name()='text']")
if (-not $rect -or -not $text) { throw "icon.svg: expected one rect and one text node" }

$keyW  = if ($rect.HasAttribute('width'))  { [double]$rect.GetAttribute('width') }  else { $vbW }
$keyH  = if ($rect.HasAttribute('height')) { [double]$rect.GetAttribute('height') } else { $vbH }
$radius = [double]$rect.GetAttribute('rx')
$fill   = $rect.GetAttribute('fill')
$glyph  = $text.InnerText.Trim()
$fontSize = [double]$text.GetAttribute('font-size')
$tx = [double]$text.GetAttribute('x')
$ty = [double]$text.GetAttribute('y')
$ink  = $text.GetAttribute('fill')
$anchor = $text.GetAttribute('text-anchor')

if (-not $glyph) { throw "icon.svg: text node is empty" }
if (-not $fill)  { $fill = '#2b6cb0' }
if (-not $ink)   { $ink = '#ffffff' }
if (-not $anchor) { $anchor = 'start' }

# Pick the first font family from the SVG list that Windows actually has.
$families = ($text.GetAttribute('font-family') -split ',') |
  ForEach-Object { $_.Trim().Trim("'").Trim('"') } |
  Where-Object { $_ -ne '' }
$installed = [System.Windows.Media.Fonts]::SystemFontFamilies | ForEach-Object { $_.Source }
$family = $families | Where-Object { $installed -contains $_ } | Select-Object -First 1
if (-not $family) { $family = 'Nirmala UI' }
Write-Output "icon.svg: font family -> $family"

$brushConverter = New-Object System.Windows.Media.BrushConverter
$bgBrush  = $brushConverter.ConvertFromString($fill)
$inkBrush = $brushConverter.ConvertFromString($ink)
$culture  = [Globalization.CultureInfo]::GetCultureInfo('ne-NP')

foreach ($size in $Sizes) {
  if ($size -le 0) { continue }
  $scale = $size / [Math]::Max($vbW, $vbH)

  $visual = New-Object System.Windows.Media.DrawingVisual
  $visual.Transform = New-Object System.Windows.Media.ScaleTransform($scale, $scale)

  $dc = $visual.RenderOpen()
  $dc.DrawRoundedRectangle(
    $bgBrush, $null,
    (New-Object System.Windows.Rect(0, 0, $keyW, $keyH)),
    $radius, $radius)

  $typeface = New-Object System.Windows.Media.Typeface($family, [System.Windows.FontStyles]::Normal, [System.Windows.FontWeights]::SemiBold, [System.Windows.FontStretches]::Normal)
  $ft = New-Object System.Windows.Media.FormattedText(
    $glyph, $culture, [System.Windows.FlowDirection]::LeftToRight,
    $typeface, $fontSize, $inkBrush, 1.0)
  $ft.TextAlignment = [System.Windows.TextAlignment]::Left

  $left = switch ($anchor) {
    'middle' { $tx - ($ft.Width / 2) }
    'end'    { $tx - $ft.Width }
    default  { $tx }
  }
  $top = $ty - $ft.Baseline
  $dc.DrawText($ft, (New-Object System.Windows.Point($left, $top)))
  $dc.Close()

  $rtb = New-Object System.Windows.Media.Imaging.RenderTargetBitmap(
    $size, $size, 96, 96, [System.Windows.Media.PixelFormats]::Pbgra32)
  $rtb.Render($visual)

  $encoder = New-Object System.Windows.Media.Imaging.PngBitmapEncoder
  $encoder.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($rtb))

  $out = Join-Path $OutDir ("icon-{0}.png" -f $size)
  $stream = [IO.File]::Create($out)
  try { $encoder.Save($stream) } finally { $stream.Dispose() }
  Write-Output ("wrote {0} ({1}x{1})" -f $out, $size)
}
