# 차곡차곡 한국어 노트 · 연습실

학습자 주소: https://krtutorys-practice.vercel.app (홈) · /eumeuro/ (-(으)므로) · /aseo/ (-아/어서) · /aado/ (-아/어도) · /aya/ (-아/어야) · /neungeot/ (-(으)ㄴ/는 것) · /jiman/ (-지만) · /ppunman/ (-(으)ㄹ 뿐만 아니라)
언어 링크: 주소 끝에 `#de` `#en` `#uz` `#ru` `#vi` `#zh` `#ky`

## 폴더 구조
```
index.html            홈 (문법 목록)
app/app.js            모든 문법이 함께 쓰는 연습 화면 코드
app/app.css           모든 문법이 함께 쓰는 디자인
app/ui.json           화면 문구 7개 언어 번역 (버튼, 안내, 피드백)
app/grammars.json     홈에 보이는 문법 목록
eumeuro/index.html    -(으)므로 페이지 (짧은 껍데기 파일)
eumeuro/data.json     -(으)므로 문제, 정답, 피드백, 문제 번역
api/ai.js             AI 튜터 서버 기능 (키는 Vercel 환경 변수 AI_GATEWAY_API_KEY)
```

## 새 문법 추가하는 법 (예: -기 때문에 → 폴더 이름 gittaemune)
1. Claude에게 새 문법의 `data.json`을 만들어 달라고 해요. (형식은 eumeuro/data.json 과 같아요)
2. `eumeuro/index.html`을 복사해서 `gittaemune/index.html`로 만들고, 안의 `data-grammar="eumeuro"`를 `data-grammar="gittaemune"`으로 바꿔요. 제목(title)도 바꿔요.
3. `gittaemune/data.json`을 같은 폴더에 넣어요.
4. `app/grammars.json` 목록에 새 문법 한 줄을 추가해요.
5. GitHub에 올리면 https://krtutorys-practice.vercel.app/gittaemune/ 가 생겨요.

## 고칠 때
- 버튼, 안내 문구, 디자인처럼 모든 문법에 공통인 것 → `app/` 폴더 파일만 바꾸면 모든 문법에 한 번에 반영돼요.
- 한 문법의 문제나 번역 → 그 문법 폴더의 `data.json`만 바꿔요.
- 올린 뒤에는 강력 새로고침(Ctrl+Shift+R)으로 확인해요.
