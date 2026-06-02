# CodeQuest: Explore Your Codebase with AI

## 프로젝트 개요

CodeQuest는 개발자가 코드베이스를 게임처럼 탐험하며 구조를 이해할 수 있도록 돕는 인터랙티브 AI 플랫폼이다.

사용자가 로컬 프로젝트 디렉토리를 입력하면, CodeQuest는 프로젝트 구조를 분석하고 이를 게임 월드 형태로 변환한다. 사용자는 각 영역을 탐험하고 NPC와 대화하며 코드의 역할과 구조를 자연스럽게 학습할 수 있다.

---

## 목표

기존 코드 분석 도구의 텍스트 중심 표현을 벗어나, 코드베이스를 시각적이고 직관적인 게임 월드로 표현하여 프로젝트 이해도를 높인다.

### 기존 분석 도구

```text
project/
├─ auth
├─ payment
└─ user
```

### CodeQuest

```text
🏰 Auth Country
🏦 Payment Kingdom
🌲 User Forest
```

사용자는 맵을 탐험하며 프로젝트 구조와 코드 흐름을 이해할 수 있다.

---

## 사용 시나리오

1. 개발자가 로컬 프로젝트 디렉토리를 선택한다.
2. CodeQuest가 프로젝트를 분석한다.
3. 프로젝트 구조를 게임 월드로 변환한다.
4. 사용자는 각 지역을 탐험하며 NPC와 상호작용한다.
5. NPC는 AI를 통해 코드의 역할과 구조를 설명한다.
6. 사용자는 퀘스트를 수행하며 프로젝트를 학습한다.

---

## 지원 언어

### MVP

* Python

향후 확장 가능:

* TypeScript
* JavaScript
* Java
* Go

---

## 코드 분석 범위

### 디렉토리 구조

예시:

```text
project/
├─ auth/
│  ├─ jwt/
│  └─ service/
└─ payment/
```

### 파일 구조

예시:

```text
auth/
├─ auth_service.py
├─ jwt_handler.py
└─ user_repository.py
```

### 파일 내부 요소

수집 대상:

* 함수(Function)
* 클래스(Class)

예시:

```python
class AuthService:
    def login(self):
        pass

    def logout(self):
        pass
```

---

## 월드 생성 규칙

### 디렉토리 → 지역

디렉토리 깊이에 따라 게임 세계의 계층을 결정한다.

예시:

```text
auth
└─ jwt
   └─ token
```

↓

```text
🌎 Auth Country
 └─ 🏰 JWT Kingdom
     └─ 🏙️ Token City
```

계층 예시:

| 디렉토리 깊이  | 게임 명칭    |
| -------- | -------- |
| Root     | World    |
| Level 1  | Country  |
| Level 2  | Kingdom  |
| Level 3  | City     |
| Level 4  | District |
| Level 5+ | Village  |

---

### 파일 → 건물

파일은 건물(Building)로 표현한다.

예시:

```text
auth_service.py
```

↓

```text
🗼 Auth Tower
```

```text
jwt_handler.py
```

↓

```text
📚 JWT Library
```

건물 이름은 사전에 정의된 세트에서 선택한다.

예시:

```python
BUILDING_TYPES = [
    "Library",
    "Tower",
    "Castle",
    "Workshop",
    "Guild",
    "Market",
    "Temple",
    "Archive"
]
```

---

## NPC 시스템

각 디렉토리에는 NPC가 배치된다.

예시:

```text
🏰 JWT Kingdom

NPC:
JWT Guardian
```

### NPC 설명

NPC 클릭 시 LLM 호출

입력:

* 디렉토리 구조
* 포함된 파일
* 포함된 클래스
* 포함된 함수

출력 예시:

> 나는 JWT Guardian이다.
>
> 이 지역은 인증 토큰 생성과 검증을 담당한다.
> 주요 건물로는 JWT Library와 Token Tower가 존재한다.

---

## AI 대화 시스템

사용자는 NPC와 자유롭게 대화할 수 있다.

예시 질문:

```text
이 프로젝트의 로그인 흐름을 설명해줘.
```

```text
JWT 토큰은 어디서 생성돼?
```

```text
AuthService는 어떤 역할을 해?
```

### 특징

* 실제 코드 기반 응답
* Agentic Workflow 지원
* Tool Calling 지원
* 필요 시 코드 검색 수행
* 프로젝트 전체 탐색 가능

---

## 퀘스트 시스템

LLM은 프로젝트를 분석하여 사용자에게 퀘스트를 제공한다.

### 입문 퀘스트

예시:

```text
JWT 토큰 생성 위치를 찾아라.
```

보상:

```text
+50 XP
```

---

### 탐험 퀘스트

예시:

```text
로그인 요청이 데이터베이스까지 도달하는 경로를 찾아라.
```

보상:

```text
+100 XP
```

---

### 구조 이해 퀘스트

예시:

```text
Auth Country의 핵심 건물 3개를 찾아라.
```

보상:

```text
+75 XP
```

---

## LLM 활용

### NPC 설명 생성

* 디렉토리 설명
* 파일 설명
* 프로젝트 구조 설명

### 사용자 질의응답

* 코드 흐름 설명
* 클래스 역할 설명
* 함수 역할 설명

### 퀘스트 생성

* 입문 퀘스트
* 탐험 퀘스트
* 구조 이해 퀘스트

### 코드 탐색 지원

* 특정 기능 위치 찾기
* 호출 흐름 분석
* 책임 분석

---

## MVP 범위

### 포함

* 로컬 디렉토리 입력
* Python 프로젝트 분석
* 디렉토리 구조 시각화
* 파일 구조 시각화
* NPC 생성
* NPC 기반 AI 설명
* AI 대화 기능
* 퀘스트 생성

### 제외

* GitHub 연동
* 멀티플레이어
* 3D 월드
* 실시간 파일 감지
* 리팩토링 자동 적용

---

## 비전

CodeQuest는 단순한 코드 분석 도구가 아니라, 개발자가 프로젝트를 게임처럼 탐험하고 학습할 수 있는 AI 기반 코드 탐험 플랫폼을 목표로 한다.
