# Sustainable Energy Materials Lab. 홈페이지

정우철 교수님 연구실 홈페이지 소스입니다. GitHub Pages로 무료로 운영합니다.
7개 페이지(Home, Research, People, News, Publications, Photo, Contact)가 모두 이 저장소에 있습니다.

## 어떤 내용을 어디서 고치나요?

| 바꾸고 싶은 것 | 고칠 파일 | 사진 넣는 곳 |
|---|---|---|
| 구성원, 졸업생 | `_data/people.yml` | `images/people/` |
| 뉴스 (Home에도 최신 5개 자동 표시) | `_data/news.yml` | - |
| 논문, 저널 표지, TOC (Home에도 최신 4편 자동 표시) | `_data/publications.yml` | `images/covers/`, `images/toc/`, 논문 PDF는 `papers/` |
| 행사 사진 | `_data/photos.yml` | `images/photo/` |
| 연구 분야 설명 (Home 슬라이드 포함) | `_data/research.yml` | `images/research/` |
| Home 소개글, 단체사진 | `_data/home.yml` | `images/home/` |
| 주소, 전화, 이메일 | `_data/lab.yml` | - |

각 파일 맨 위에 추가 방법 예시가 적혀 있습니다. 논문 저자는 약어(S. Roh)가 아니라 전체 이름(Seungwoo Roh)으로 적어야 검색에서 사람이 정확히 구분되고, 우리 연구실 사람(교수님, 현재 구성원, 졸업생)이 자동으로 굵게 표시됩니다. 공동 제1저자는 이름 뒤에 †, 교신저자는 *를 붙이면 윗첨자로 나옵니다. 아래는 구성원 기준 자세한 설명입니다.

---

## 구성원 정보 수정하기 (코딩 몰라도 됩니다)

구성원, 졸업생 정보는 **`_data/people.yml` 파일 하나**에 모두 들어 있습니다.
이 파일만 고치면 몇 분 안에 홈페이지에 자동으로 반영됩니다.

### GitHub 웹사이트에서 바로 고치는 방법

1. GitHub에서 이 저장소를 열고 `_data` 폴더 → `people.yml` 파일을 누릅니다.
2. 오른쪽 위 연필 아이콘(Edit this file)을 누릅니다.
3. 내용을 고칩니다. (아래 예시 참고)
4. 오른쪽 위 **Commit changes** 버튼 → 무엇을 바꿨는지 한 줄 적고 → **Commit changes**.
5. 1~3분 뒤 홈페이지를 새로고침하면 반영되어 있습니다.

### 새 구성원 추가하기

1. **사진 올리기**: `images/people` 폴더로 가서 **Add file → Upload files**로 사진을 올립니다.
   - 파일 이름은 영어 소문자와 하이픈으로: `gildong-hong.jpg`
   - 세로 3:4 비율 증명사진이 가장 잘 맞습니다.
2. **정보 적기**: `people.yml`에서 들어갈 그룹(Postdoc / Ph.D. / 통합과정)의 `members:` 아래에
   기존 사람 하나를 **통째로 복사해서 붙여넣고** 내용만 바꿉니다.

```yaml
      - name: Gildong Hong
        pub_name: "Gildong Hong"
        photo: gildong-hong.jpg
        position: MS/Ph.D. Integrated Course (2027. 03 – )
        research: Solid oxide fuel cells
        email: gildong@snu.ac.kr
        education:
          - B.S. Materials Science and Engineering, SNU (2027)
```

- 순서는 파일에 적힌 순서 그대로 화면에 나옵니다.
- 사진이 아직 없으면 `photo:` 줄을 지우세요. 이름 이니셜(예: GH)이 대신 표시됩니다.
- 이름 옆 작은 표시가 필요하면 `badge: Chief in Lab.` 한 줄을 추가합니다.
- 공동지도교수처럼 작은 회색 글씨가 필요하면 `note: "Co-advisor: Prof. ..."` 를 추가합니다.

### 졸업한 사람 옮기기

1. `groups` 안에서 그 사람 항목(`- name:`부터 다음 사람 전까지)을 지웁니다.
2. 아래쪽 `alumni:` 목록 **맨 위**에 한 줄을 추가합니다.

```yaml
  - { name: Dr. Gildong Hong, former: Ph.D., affiliation: Samsung Electronics, email: gildong@samsung.com }
```

### 자주 하는 실수

| 증상 | 원인과 해결 |
|---|---|
| 저장했는데 사이트가 안 바뀜 | 저장소의 **Actions** 탭에 빨간 X가 있으면 파일 형식 오류입니다. 아래 두 가지를 확인하세요. |
| 형식 오류 1 | 들여쓰기가 위아래 사람과 다름. **스페이스**로 맞추고 탭 키는 쓰지 마세요. |
| 형식 오류 2 | 내용에 콜론(`:`)이 들어감. 그 내용을 큰따옴표로 감싸세요. `note: "Co-advisor: Dr. Kim"` |
| 사진이 안 나옴 | `photo:`에 적은 이름과 실제 파일 이름이 대소문자까지 똑같은지 확인하세요. |

---

## 파일 구성 (관리자용)

| 파일 | 역할 |
|---|---|
| `_data/*.yml` | **내용 데이터** (평소에는 이것만 수정) |
| `images/people/` | 구성원 사진 |
| `index.html`, `research.html`, `news.html`, `publications.html`, `photo.html`, `contact.html` | 각 페이지 틀 |
| `_layouts/people.html` | People 페이지 틀 |
| `assets/js/cell3d.js` | Research 맨 위 3D 연료전지 장면 |
| `_layouts/home.html` | Home 페이지 틀 (슬라이드 종류는 `_data/home.yml` 의 `hero`) |
| `assets/js/site.js` | 슬라이드, 부드러운 스크롤, 사진 크게 보기, 논문 검색 |
| `_layouts/default.html` | 모든 페이지 공통 머리글/바닥글 |
| `assets/css/style.css` | 디자인 (색은 맨 위 `:root` 값만 바꾸면 전체 적용) |
| `_config.yml` | 사이트 이름, 상단 메뉴, 배너 사진 설정 |

### 처음 GitHub Pages에 올리는 방법

1. GitHub에서 새 저장소(Public)를 만들고, 이 폴더의 파일을 모두 올립니다.
2. 저장소 **Settings → Pages**에서 Source를 `Deploy from a branch`, Branch를 `main` / `/ (root)`로 저장합니다.
3. 몇 분 뒤 `https://<계정이름>.github.io/<저장소이름>/people/`에서 확인합니다.
   - 저장소 이름이 `<계정이름>.github.io`가 아니면, `_config.yml`의 `baseurl`에 `"/<저장소이름>"`을 적어야 사진과 디자인이 제대로 나옵니다.
4. 사이트에 쓰이는 사진, 영상, 논문 PDF는 모두 이 저장소에 있습니다 (Wix에 의존하지 않음).
