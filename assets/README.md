# assets

カード画像（cards/wq01.webp〜wq32.webp）と音声（sounds/vocal.mp3, sounds/silent.wav）は
ここに実ファイルとして分離する想定。ただし現在のGitHub連携（push-files）はUTF-8テキスト専用で
バイナリをpushできないため、ブランチ上のコードでは従来通りbase64埋め込み
（js/data/cards.js の ART、js/effects/sound.js の BGM_VOCAL_SRC / BGM_SILENT_SRC）のままにしている。
バイナリpush手段が使えるようになったら、ARTの値を assets/cards/wqXX.webp へのパスに置き換える。
