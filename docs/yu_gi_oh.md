# Yu-Gi-Oh! 카드 이미지 및 ID 조회 API 사용 정리

## 1. 사용 API

카드 기본 데이터와 영문 카드 이미지는 **YGOPRODeck API**를 사용한다.

```text
https://db.ygoprodeck.com/api/v7/cardinfo.php
```

이 API는 카드명, 카드 타입, 효과 텍스트, 속성, 종족, 레벨/랭크/링크, 공격력/수비력, 세트 정보, 가격 정보, 카드 이미지 URL 등을 제공한다.

## 2. 중요한 제약

YGOPRODeck API의 카드 이미지는 기본적으로 **영문판 카드 이미지**이다.

일본어판, 한국어판 카드 전면 이미지를 안정적으로 대량 제공하는 공개 API는 확인하기 어렵다.

따라서 다음과 같이 구분해서 사용하는 것이 적절하다.

| 목적              | 권장 방법                              |
| --------------- | ---------------------------------- |
| 카드 전면 이미지       | YGOPRODeck 영문 이미지 사용               |
| 카드 일러스트만 필요     | YGOPRODeck cropped 이미지 사용          |
| 카드명으로 이미지 ID 조회 | YGOPRODeck `name` 또는 `fname` 검색 사용 |
| 한국어/일본어 카드 이미지  | 공식 DB 외부 링크 처리 권장                  |
| 공개/상업 서비스       | 권리자 허가 또는 법률 검토 필요                 |

## 3. 카드명으로 카드 ID 조회

### 3.1 정확한 카드명 검색

카드명을 정확히 알고 있다면 `name` 파라미터를 사용한다.

```text
https://db.ygoprodeck.com/api/v7/cardinfo.php?name=Dark Magician
```

예상 응답 일부:

```json
{
  "data": [
    {
      "id": 46986414,
      "name": "Dark Magician",
      "type": "Normal Monster",
      "desc": "''The ultimate wizard in terms of attack and defense.''",
      "atk": 2500,
      "def": 2100,
      "race": "Spellcaster",
      "attribute": "DARK",
      "card_images": [
        {
          "id": 46986414,
          "image_url": "https://images.ygoprodeck.com/images/cards/46986414.jpg",
          "image_url_small": "https://images.ygoprodeck.com/images/cards_small/46986414.jpg",
          "image_url_cropped": "https://images.ygoprodeck.com/images/cards_cropped/46986414.jpg"
        }
      ]
    }
  ]
}
```

여기서 이미지 ID는 다음 위치에 있다.

```text
data[0].card_images[0].id
```

## 4. 부분 카드명 검색

정확한 카드명을 모를 경우 `fname` 파라미터를 사용한다.

```text
https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=magician
```

`fname`은 부분 문자열 검색이다.
예를 들어 `magician`을 검색하면 이름에 `magician`이 포함된 여러 카드가 반환될 수 있다.

## 5. 카드 ID로 조회

카드 ID를 이미 알고 있다면 `id` 파라미터를 사용한다.

```text
https://db.ygoprodeck.com/api/v7/cardinfo.php?id=46986414
```

## 6. 이미지 URL 구조

YGOPRODeck의 카드 이미지는 다음 URL 구조를 가진다.

### 6.1 카드 전면 이미지

```text
https://images.ygoprodeck.com/images/cards/{image_id}.jpg
```

예시:

```text
https://images.ygoprodeck.com/images/cards/46986414.jpg
```

### 6.2 작은 카드 이미지

```text
https://images.ygoprodeck.com/images/cards_small/{image_id}.jpg
```

예시:

```text
https://images.ygoprodeck.com/images/cards_small/46986414.jpg
```

### 6.3 일러스트 크롭 이미지

```text
https://images.ygoprodeck.com/images/cards_cropped/{image_id}.jpg
```

예시:

```text
https://images.ygoprodeck.com/images/cards_cropped/46986414.jpg
```

## 7. `card_images` 배열 주의사항

한 카드가 항상 하나의 이미지만 가지는 것은 아니다.

대체 일러스트가 존재하는 카드의 경우 `card_images` 배열에 여러 이미지가 들어갈 수 있다.

예시 구조:

```json
{
  "name": "Dark Magician",
  "card_images": [
    {
      "id": 46986414,
      "image_url": "https://images.ygoprodeck.com/images/cards/46986414.jpg",
      "image_url_small": "https://images.ygoprodeck.com/images/cards_small/46986414.jpg",
      "image_url_cropped": "https://images.ygoprodeck.com/images/cards_cropped/46986414.jpg"
    },
    {
      "id": 38033121,
      "image_url": "https://images.ygoprodeck.com/images/cards/38033121.jpg",
      "image_url_small": "https://images.ygoprodeck.com/images/cards_small/38033121.jpg",
      "image_url_cropped": "https://images.ygoprodeck.com/images/cards_cropped/38033121.jpg"
    }
  ]
}
```

따라서 DB 설계 시 카드 1개에 이미지 1개만 있다고 가정하지 않는 것이 좋다.

권장 구조:

```text
cards
- id
- name
- type
- desc
- atk
- def
- race
- attribute
- ...

card_images
- image_id
- card_id
- image_url
- image_url_small
- image_url_cropped
- sort_order
```

## 8. Python 사용 예시

### 8.1 카드명으로 이미지 ID 조회

```python
import requests


def get_card_image_ids(card_name: str):
    url = "https://db.ygoprodeck.com/api/v7/cardinfo.php"
    params = {
        "name": card_name
    }

    response = requests.get(url, params=params, timeout=30)
    response.raise_for_status()

    json_data = response.json()
    cards = json_data["data"]

    result = []

    for card in cards:
        for image in card.get("card_images", []):
            result.append({
                "card_id": card["id"],
                "card_name": card["name"],
                "image_id": image["id"],
                "image_url": image["image_url"],
                "image_url_small": image["image_url_small"],
                "image_url_cropped": image["image_url_cropped"],
            })

    return result


images = get_card_image_ids("Dark Magician")

for item in images:
    print(item)
```

### 8.2 부분 카드명 검색

```python
import requests


def search_cards_by_partial_name(keyword: str):
    url = "https://db.ygoprodeck.com/api/v7/cardinfo.php"
    params = {
        "fname": keyword
    }

    response = requests.get(url, params=params, timeout=30)
    response.raise_for_status()

    return response.json()["data"]


cards = search_cards_by_partial_name("magician")

for card in cards:
    print(card["id"], card["name"])
```

### 8.3 이미지 다운로드

```python
import requests
from pathlib import Path
from time import sleep


def download_card_images(card_name: str, output_dir: str = "ygo_images"):
    api_url = "https://db.ygoprodeck.com/api/v7/cardinfo.php"
    params = {
        "name": card_name
    }

    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)

    response = requests.get(api_url, params=params, timeout=30)
    response.raise_for_status()

    cards = response.json()["data"]

    for card in cards:
        for image in card.get("card_images", []):
            image_id = image["id"]
            image_url = image["image_url"]

            path = out / f"{image_id}.jpg"

            if path.exists():
                continue

            img_response = requests.get(image_url, timeout=30)
            img_response.raise_for_status()

            path.write_bytes(img_response.content)

            sleep(0.1)


download_card_images("Dark Magician")
```

## 9. Node.js 사용 예시

### 9.1 카드명으로 이미지 ID 조회

```js
async function getCardImageIds(cardName) {
  const url = new URL("https://db.ygoprodeck.com/api/v7/cardinfo.php");
  url.searchParams.set("name", cardName);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  const json = await response.json();

  return json.data.flatMap((card) =>
    (card.card_images ?? []).map((image) => ({
      cardId: card.id,
      cardName: card.name,
      imageId: image.id,
      imageUrl: image.image_url,
      imageUrlSmall: image.image_url_small,
      imageUrlCropped: image.image_url_cropped,
    }))
  );
}

getCardImageIds("Dark Magician")
  .then(console.log)
  .catch(console.error);
```

### 9.2 부분 카드명 검색

```js
async function searchCardsByPartialName(keyword) {
  const url = new URL("https://db.ygoprodeck.com/api/v7/cardinfo.php");
  url.searchParams.set("fname", keyword);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  const json = await response.json();
  return json.data;
}

searchCardsByPartialName("magician")
  .then((cards) => {
    for (const card of cards) {
      console.log(card.id, card.name);
    }
  })
  .catch(console.error);
```

## 10. API 호출 제한

YGOPRODeck API는 과도한 요청을 제한한다.

대량 수집 시 다음 원칙을 지킨다.

```text
- 요청 간 딜레이를 둔다.
- 동일 카드/이미지는 중복 다운로드하지 않는다.
- 이미지는 직접 핫링크하지 않고 저장 후 자체 제공한다.
- 전체 데이터를 자주 다시 받지 않는다.
- 실패한 요청은 지수 백오프 방식으로 재시도한다.
```

권장 흐름:

```text
1. cardinfo.php 전체 데이터 1회 요청
2. 응답 JSON 저장
3. card_images 배열 순회
4. 이미지 URL 다운로드
5. image_id 기준으로 중복 제거
6. 로컬/S3/R2/CDN 등에 저장
7. 애플리케이션에서는 자체 저장소 이미지 사용
```

## 11. 한국어/일본어 이미지에 대한 처리 방침

YGOPRODeck는 영문 카드 이미지를 제공한다.

한국어판/일본어판 카드 전면 이미지는 다음 방식 중 하나로 처리한다.

### 11.1 저장하지 않고 공식 DB 링크만 저장

가장 안전한 방식이다.

```text
cards
- id
- name_en
- name_ko
- name_ja
- official_db_url_ko
- official_db_url_ja
```

애플리케이션에서는 한국어/일본어 카드 이미지를 직접 제공하지 않고, 공식 DB 페이지로 연결한다.

### 11.2 내부 참고용으로만 관리

개인 학습, 연구, 내부 도구 용도로만 제한한다.

공개 배포, 상업 서비스, 대량 재배포에는 사용하지 않는다.

### 11.3 공개 서비스에서는 사용하지 않음

권리자 허가 없이 한국어판/일본어판 카드 이미지를 수집해 공개 서비스에 제공하는 방식은 피한다.

## 12. 권장 DB 스키마 예시

### 12.1 `cards`

```sql
CREATE TABLE cards (
    id BIGINT PRIMARY KEY,
    name_en TEXT NOT NULL,
    type TEXT,
    description TEXT,
    atk INTEGER,
    def INTEGER,
    race TEXT,
    attribute TEXT,
    archetype TEXT
);
```

### 12.2 `card_images`

```sql
CREATE TABLE card_images (
    image_id BIGINT PRIMARY KEY,
    card_id BIGINT NOT NULL,
    image_url TEXT NOT NULL,
    image_url_small TEXT,
    image_url_cropped TEXT,
    local_path TEXT,
    sort_order INTEGER DEFAULT 0,

    FOREIGN KEY (card_id) REFERENCES cards(id)
);
```

### 12.3 `card_names`

```sql
CREATE TABLE card_names (
    card_id BIGINT NOT NULL,
    language TEXT NOT NULL,
    name TEXT NOT NULL,

    PRIMARY KEY (card_id, language),
    FOREIGN KEY (card_id) REFERENCES cards(id)
);
```

예시:

```text
language = 'en'
language = 'ko'
language = 'ja'
```

## 13. 권장 구현 흐름

```text
1. YGOPRODeck API에서 전체 카드 데이터 수집
2. cards 테이블 저장
3. card_images 배열을 별도 테이블로 저장
4. image_url 이미지를 다운로드
5. image_id 기준으로 파일명 저장
6. 한국어/일본어 카드명은 별도 테이블로 관리
7. 한국어/일본어 전면 이미지는 직접 저장하지 않고 공식 DB 링크 처리
```

## 14. 핵심 요약

```text
카드명 → YGOPRODeck API name/fname 검색
카드 ID → data[].id
이미지 ID → data[].card_images[].id
전면 이미지 → image_url
작은 이미지 → image_url_small
일러스트 크롭 → image_url_cropped
일본어/한국어 이미지 → 공개 API로 안정적 확보 어려움
대량 이미지 사용 → 직접 핫링크 금지, 자체 저장 권장
```
