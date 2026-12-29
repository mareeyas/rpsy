#!/bin/bash
# Rebuilds every picture in /art. Needs clang and ImageMagick.  usage: tools/art/build.sh [people|monsters|places]
set -e; cd "$(dirname "$0")"; O=../../art; T=$(mktemp -d); mkdir -p $O
for p in people monsters places; do clang -O3 -ffast-math -march=native $p.c -o $T/$p -lm 2>/dev/null; done; export T O
P="freud anna rogers may jung adler maslow skinner piaget erikson bandura beck enriquez horney james allport pavlov vygotsky binet wundt watson ellis ainsworth frankl kohlberg"
if [[ -z $1 || $1 == people ]]; then for h in $P; do for q in 0 1 2 3 4; do echo $h $q; done; done | xargs -P4 -L1 bash -c '$T/people $T/$0$1.pam 520 600 2 $1 $0 && convert $T/$0$1.pam -quality 86 -define webp:alpha-quality=88 $O/p-$0-$1.webp && { [ $1 != 0 ] || convert $T/$0$1.pam -crop 330x330+95+18 +repage -resize 160x160 -quality 86 $O/f-$0.webp; }'; fi
if [[ -z $1 || $1 == monsters ]]; then for k in "0 wraith" "1 spider" "2 ghoul" "3 horror" "4 colossus"; do for q in 0 1 2; do echo $k $q; done; done | xargs -P4 -L1 bash -c '$T/monsters $T/m$0$2.pam 640 640 2 $0 $2 && convert $T/m$0$2.pam -quality 82 -define webp:alpha-quality=85 $O/m-$1-$2.webp'; python3 fade.py $O/m-spider-*.webp $O/m-horror-*.webp; fi
if [[ -z $1 || $1 == places ]]; then for k in "0 res" "1 dev" "2 pers" "3 abn" "4 assess" "5 cth" "6 ethr" "7 final" "8 room"; do echo $k; done | xargs -P4 -L1 bash -c '$T/places $T/s$0.pam 1440 900 2 $0 && convert $T/s$0.pam -alpha off -quality 78 $O/s-$1.webp && convert $T/s$0.pam -alpha off -resize 480x300 -quality 74 $O/t-$1.webp'; fi
rm -rf $T
