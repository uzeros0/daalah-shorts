# daalah-shorts

유튜브 채널 **다알아연구소**의 쇼츠 제작 코드입니다. 설계는 [DESIGN.md](DESIGN.md)를 보세요.

```bash
./setup.sh
python3 episodes/001-airplane-window/tts.py
python3 episodes/001-airplane-window/video.py 5
```

결과는 `work/out.mp4`에 생깁니다. `videos/`에는 업로드할 영상, `topics.json`에는 다룬 주제가 있습니다.

음성은 Supertonic 3(AI 음성), 글꼴은 Black Han Sans와 Noto Sans KR(OFL)입니다.
