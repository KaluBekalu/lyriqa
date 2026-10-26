#!/bin/zsh
# Frames the raw 1320x2868 captures with a caption in the brand style.
# Output stays 1320x2868 (6.9" iPhone) so App Store Connect accepts it as-is.
#   zsh scripts/frame-screenshots.sh            # from mobile/
set -e
cd "$(dirname "$0")/.."
RAW=store/screenshots/raw
OUT=store/screenshots/framed
mkdir -p "$OUT"

FONT_BOLD=assets/fonts/Menbere-Bold.ttf
FONT=assets/fonts/Menbere-Regular.ttf
W=1320; H=2868
SHOT_W=1130                     # scaled screenshot width
CAP_H=540                       # caption band height

# name | background | ink | caption line 1 | caption line 2
frame() {
  local name=$1 bg=$2 ink=$3 muted=$4 l1=$5 l2=$6
  local shot_h=$(( SHOT_W * H / W ))
  local tmp=${TMPDIR:-/tmp}/lyriqa-frame-$$
  mkdir -p "$tmp"
  # Rounded-corner mask, applied to the scaled capture, then a soft shadow.
  magick -size ${SHOT_W}x${shot_h} xc:none -fill white \
    -draw "roundrectangle 0,0 $((SHOT_W-1)),$((shot_h-1)) 64,64" "$tmp/mask.png"
  magick "$RAW/$name.png" -resize ${SHOT_W}x${shot_h}! "$tmp/mask.png" \
    -alpha off -compose CopyOpacity -composite "$tmp/shot.png"
  magick "$tmp/shot.png" \( +clone -background black -shadow 30x36+0+20 \) +swap \
    -background none -layers merge +repage "$tmp/shot-shadow.png"
  magick -size ${W}x${H} xc:"$bg" \
    \( -background none -fill "$ink" -font "$FONT_BOLD" -pointsize 72 -size 1160x -gravity center caption:"$l1" \) \
      -gravity north -geometry +0+130 -composite \
    \( -background none -fill "$muted" -font "$FONT" -pointsize 46 -size 1160x -gravity center caption:"$l2" \) \
      -gravity north -geometry +0+330 -composite \
    "$tmp/shot-shadow.png" -gravity north -geometry +0+$CAP_H -composite \
    -crop ${W}x${H}+0+0 +repage "$OUT/$name.png"
  rm -rf "$tmp"
  echo "framed $name"
}

frame 1-reader-light "#f6efe0" "#241c12" "#6b5a43" "ግጥሙን በግዕዝ ፊደል ያንብቡ" "Lyrics in a typeface made for Ethiopic"
frame 2-reader-dark  "#120d0a" "#f8f1e2" "#cdbfa6" "ለሌሊት የጨለማ ገጽታ" "Dark mode for evening worship"
frame 3-search       "#f6efe0" "#241c12" "#6b5a43" "በርዕስ ወይም በስንኝ ይፈልጉ" "Search by title, artist, or a line you remember"
frame 4-browse       "#f6efe0" "#241c12" "#6b5a43" "ከ3,000 በላይ መዝሙሮች" "Over 3,000 mezmur, 188 artists, 398 albums"
frame 5-library      "#f6efe0" "#241c12" "#6b5a43" "የተመረጡ እና በቅርብ ያዩዋቸው" "Favorites and recents, readable offline"
frame 6-settings     "#f6efe0" "#241c12" "#6b5a43" "ሦስት የፊደል ቅርጾች" "Three typefaces, Amharic or English interface"

identify "$OUT"/*.png
