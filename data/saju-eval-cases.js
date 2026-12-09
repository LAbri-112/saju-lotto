window.SAJU_EVAL_CASES = {
  "schemaVersion": 1,
  "updatedAt": "2026-06-08",
  "sourceBasis": "own_created_evaluation_cases",
  "sourceHint": "만세력 계산과 상담형 문체를 검증하기 위한 익명 평가셋입니다.",
  "license": {
    "type": "own_created",
    "source": "directly_written",
    "allowedUse": [
      "evaluation",
      "calendar_validation"
    ],
    "notes": "개인정보가 아닌 합성 평가 케이스만 기본 포함합니다."
  },
  "rules": [],
  "cases": [],
  "evalCases": [
    {
      "id": "ipchun-minus-one-minute",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2024",
      "input": {
        "birthDate": "2024-02-04",
        "birthTime": "17:26",
        "birthPlace": "seoul",
        "timeCorrection": true
      },
      "expected": {
        "pillars": {
          "year": "계묘",
          "month": "을축",
          "day": "무술",
          "hour": "경신"
        }
      }
    },
    {
      "id": "ipchun-at-minute-apparent-time",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2024",
      "input": {
        "birthDate": "2024-02-04",
        "birthTime": "17:27",
        "birthPlace": "seoul",
        "timeCorrection": true
      },
      "expected": {
        "pillars": {
          "year": "갑진",
          "month": "병인",
          "day": "무술",
          "hour": "경신"
        }
      }
    },
    {
      "id": "ipchun-at-minute-civil-clock",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2024",
      "input": {
        "birthDate": "2024-02-04",
        "birthTime": "17:27"
      },
      "expected": {
        "pillars": {
          "year": "갑진",
          "month": "병인",
          "day": "무술",
          "hour": "신유"
        },
        "fortune": {
          "at": "2024-02-04T15:01:00Z",
          "periods": {
            "today": "기해",
            "tomorrow": "경자",
            "week": "기해 경자 신축 임인 계묘 갑진 을사",
            "month": "을축 병인"
          }
        }
      }
    },
    {
      "id": "gyeongchip-before",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2024",
      "input": {
        "birthDate": "2024-03-05",
        "birthTime": "11:22"
      },
      "expected": {
        "pillars": {
          "year": "갑진",
          "month": "병인",
          "day": "무진"
        }
      }
    },
    {
      "id": "gyeongchip-at",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2024",
      "input": {
        "birthDate": "2024-03-05",
        "birthTime": "11:23"
      },
      "expected": {
        "pillars": {
          "year": "갑진",
          "month": "정묘",
          "day": "무진"
        }
      }
    },
    {
      "id": "ipchun-unknown-time",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2024",
      "input": {
        "birthDate": "2024-02-04",
        "birthTime": "",
        "unknownTime": true,
        "birthBranch": 11
      },
      "expected": {
        "pillars": {
          "year": "계묘",
          "month": "을축",
          "day": "무술"
        },
        "timingNote": "연주·월주"
      }
    },
    {
      "id": "ipchun-approximate-time",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2024",
      "input": {
        "birthDate": "2024-02-04",
        "birthTime": "",
        "birthBranch": 9
      },
      "expected": {
        "pillars": {
          "year": "갑진",
          "month": "병인"
        },
        "timingNote": "중간 시각"
      }
    },
    {
      "id": "early-zi",
      "anonymized": true,
      "sourceBasis": "https://encykorea.aks.ac.kr/Article/E0025957",
      "input": {
        "birthDate": "2024-02-04",
        "birthTime": "00:00"
      },
      "expected": {
        "pillars": {
          "day": "무술",
          "hour": "임자"
        }
      }
    },
    {
      "id": "traditional-late-zi",
      "anonymized": true,
      "sourceBasis": "https://encykorea.aks.ac.kr/Article/E0025957",
      "input": {
        "birthDate": "2024-02-04",
        "birthTime": "23:00"
      },
      "expected": {
        "pillars": {
          "day": "기해",
          "hour": "갑자"
        }
      }
    },
    {
      "id": "midnight-split-zi",
      "anonymized": true,
      "sourceBasis": "https://encykorea.aks.ac.kr/Article/E0025957",
      "input": {
        "birthDate": "2024-02-04",
        "birthTime": "23:00",
        "midnightRule": "split"
      },
      "expected": {
        "pillars": {
          "day": "무술",
          "hour": "임자"
        }
      }
    },
    {
      "id": "zi-on-evening-before-ipchun",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2024",
      "input": {
        "birthDate": "2024-02-03",
        "birthTime": "23:45"
      },
      "expected": {
        "pillars": {
          "year": "계묘",
          "month": "을축",
          "day": "무술"
        }
      }
    },
    {
      "id": "lunar-regular",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/file/astro_almanac_pdf/20221209095149975.pdf#page=8",
      "input": {
        "birthDate": "2023-02-01",
        "calendar": "lunar"
      },
      "expected": {
        "solarDate": "2023-2-20",
        "pillars": {
          "day": "기유"
        }
      }
    },
    {
      "id": "lunar-leap",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/file/astro_almanac_pdf/20221209095149975.pdf#page=8",
      "input": {
        "birthDate": "2023-02-01",
        "calendar": "lunar-leap"
      },
      "expected": {
        "solarDate": "2023-3-22",
        "pillars": {
          "day": "기묘"
        }
      }
    },
    {
      "id": "korean-2017-leap",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/life/pageView/1",
      "input": {
        "birthDate": "2017-05-01",
        "calendar": "lunar-leap"
      },
      "expected": {
        "solarDate": "2017-6-24"
      }
    },
    {
      "id": "lunar-regular-day-30",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/file/astro_almanac_pdf/20221209095149975.pdf#page=8",
      "input": {
        "birthDate": "2023-02-30",
        "calendar": "lunar"
      },
      "expected": {
        "solarDate": "2023-3-21"
      }
    },
    {
      "id": "lunar-leap-day-30-invalid",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/file/astro_almanac_pdf/20221209095149975.pdf#page=8",
      "input": {
        "birthDate": "2023-02-30",
        "calendar": "lunar-leap"
      },
      "expected": {
        "invalid": true
      }
    },
    {
      "id": "missing-leap-month",
      "anonymized": true,
      "sourceBasis": "https://astro.kasi.re.kr/kor/life/post/calendarData?year=2024",
      "input": {
        "birthDate": "2024-02-01",
        "calendar": "lunar-leap"
      },
      "expected": {
        "invalid": true
      }
    },
    {
      "id": "non-leap-february-29",
      "anonymized": true,
      "sourceBasis": "Gregorian calendar",
      "input": {
        "birthDate": "2023-02-29"
      },
      "expected": {
        "invalid": true
      }
    },
    {
      "id": "historical-half-hour-offset",
      "anonymized": true,
      "sourceBasis": "IANA tzdb Asia/Seoul",
      "input": {
        "birthDate": "1955-01-15",
        "birthTime": "09:40",
        "birthPlace": "seoul",
        "timeCorrection": true
      },
      "expected": {
        "civilShift": 30
      }
    },
    {
      "id": "pension-date-dst",
      "anonymized": true,
      "sourceBasis": "IANA tzdb Asia/Seoul",
      "input": {
        "birthDate": "1988-01-15",
        "birthTime": "09:40",
        "pensionBirthDate": "1988-07-15",
        "birthPlace": "seoul",
        "timeCorrection": true
      },
      "expected": {
        "civilShift": 0,
        "pensionCivilShift": -60
      }
    },
    {
      "id": "skipped-clock",
      "anonymized": true,
      "sourceBasis": "IANA tzdb Asia/Seoul",
      "input": {
        "birthDate": "1988-05-08",
        "birthTime": "02:15"
      },
      "expected": {
        "invalid": true
      }
    },
    {
      "id": "repeated-clock",
      "anonymized": true,
      "sourceBasis": "IANA tzdb Asia/Seoul",
      "input": {
        "birthDate": "1988-10-09",
        "birthTime": "02:15"
      },
      "expected": {
        "timingNote": "두 번"
      }
    }
  ]
};
