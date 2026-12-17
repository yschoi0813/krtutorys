# Vercel에서 AI 튜터 YS 켜기

## 폴더 구성
```
index.html      ← 웹앱 (기존 파일과 바꾸기)
api/ai.js       ← AI 요청을 Anthropic API로 보내는 서버 기능 (새로 추가)
```

## 1. 키 만들기 (Vercel AI Gateway 키를 쓰면 Vercel에서 요금이 청구됩니다)
Vercel AI Gateway 키(`vck_...`)를 쓰는 경우 이 단계는 건너뛰고, Vercel의 AI Gateway 메뉴에서 사용 한도를 설정하세요.

Anthropic 키를 쓰는 경우:
1. https://console.anthropic.com 에 가입하고 결제 수단을 등록합니다.
2. **API Keys** 메뉴에서 키를 만들고 복사해 둡니다. (키는 다른 사람에게 보여 주지 마세요)
3. **Limits / Billing**에서 **월 사용 한도**를 꼭 정해 두세요. 예상보다 많이 쓰이는 것을 막아 줍니다.

## 2. 파일 올리기
- GitHub 연결: 저장소에 `index.html`을 교체하고 `api` 폴더와 `api/ai.js`를 추가한 뒤 커밋합니다.
- 직접 업로드: 프로젝트 폴더에 같은 구성으로 넣고 다시 배포합니다.

## 3. Vercel 환경 변수 설정
Vercel → 프로젝트 → **Settings → Environment Variables**

| 이름 | 값 | 필수 |
|---|---|---|
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway 키 (`vck_`로 시작) | 둘 중 하나 필수 |
| `ANTHROPIC_API_KEY` | Anthropic 키 (`sk-ant-`로 시작) | 둘 중 하나 필수 |
| `ALLOWED_ORIGINS` | `https://krarbeitsblattde.vercel.app` (여러 개면 쉼표로 구분) | 추천 |
| `RATE_LIMIT` | 10분당 IP별 요청 수 (기본 30) | 선택 |
| `AI_MODEL` | 사용할 모델 (Gateway 기본 `anthropic/claude-haiku-5.5`) | 선택 |

저장한 뒤 **Deployments → Redeploy**를 눌러야 적용됩니다.

## 4. 확인
- 브라우저에서 `https://krarbeitsblattde.vercel.app/api/ai` 를 열어 `{"ok":true}` 가 보이면 성공입니다.
- 웹앱 오른쪽 아래에 🤖 AI 튜터 YS 버튼이 나타나고, 3단계에서 AI 피드백이 나옵니다.
- `{"ok":false}` 이면 환경 변수가 저장되지 않았거나 다시 배포하지 않은 것입니다.

## 안전장치 (api/ai.js에 들어 있음)
- API 키는 서버에만 있고 학습자 화면에는 노출되지 않습니다.
- 이 워크북 범위 밖의 요청은 거절하도록 AI에 지시합니다.
- 한 번에 보낼 수 있는 글자 수, 대화 길이, 답변 길이를 제한합니다.
- IP별 요청 횟수를 제한합니다. (간단한 방식이라 완벽하지 않으니 월 사용 한도를 꼭 함께 설정하세요)
