// Configuración de orientación y transformación de mapas de tarkovdocsmap.com
export default {
  "source": "https://tarkovdocsmap.com/map-data.js",
  "maps": {
    "factory": {
      "siteId": "factory",
      "mapKey": "factory",
      "method": "ecc",
      "markerSet": "minified",
      "orientation": "rot0",
      "sourceFile": "factory/factory_minified.webp",
      "siteWidth": 5279,
      "siteHeight": 3797,
      "ourWidth": 1600,
      "ourHeight": 1727,
      "crop": [
        0.12,
        0.19,
        0.64,
        0.92
      ],
      "warp": [
        [
          1.1247811317443848,
          0.02401251345872879,
          -144.00425720214844
        ],
        [
          0.0009180294000543654,
          0.9941390156745911,
          46.248023986816406
        ]
      ]
    },
    "customs": {
      "siteId": "customs",
      "mapKey": "customs",
      "method": "ecc",
      "markerSet": "full-normal",
      "orientation": "rot180",
      "sourceFile": "customs/customs_full_base.webp",
      "siteWidth": 3820,
      "siteHeight": 1986,
      "ourWidth": 1600,
      "ourHeight": 806,
      "crop": [
        0.01,
        0.07,
        0.99,
        1
      ],
      "warp": [
        [
          0.9597868323326111,
          0.0025973699521273375,
          32.4422721862793
        ],
        [
          0.001403903472237289,
          0.9401031136512756,
          38.54988098144531
        ]
      ]
    },
    "interchange": {
      "siteId": "interchange",
      "mapKey": "interchange",
      "method": "ecc",
      "markerSet": "base",
      "orientation": "rot0",
      "sourceFile": "interchange/interchange_base.webp",
      "siteWidth": 4800,
      "siteHeight": 2700,
      "ourWidth": 1600,
      "ourHeight": 1344,
      "crop": [
        0.008,
        0.12,
        0.495,
        0.9
      ],
      "warp": [
        [
          1.0115008354187012,
          0.001138925552368164,
          -11.132506370544434
        ],
        [
          -0.009728101082146168,
          1.0085740089416504,
          5.218995094299316
        ]
      ]
    },
    "ground-zero": {
      "siteId": "ground-zero",
      "mapKey": "ground-zero",
      "method": "ecc",
      "markerSet": "base",
      "orientation": "rot90",
      "sourceFile": "ground zero/ground_zero_base.webp",
      "siteWidth": 6920,
      "siteHeight": 6920,
      "ourWidth": 1600,
      "ourHeight": 1143,
      "crop": [
        0.09,
        0.08,
        0.58,
        0.99
      ],
      "warp": [
        [
          1.0305955410003662,
          0.0037571589928120375,
          -7.447722911834717
        ],
        [
          0.01004563458263874,
          1.0013340711593628,
          7.56898307800293
        ]
      ]
    },
    "reserve": {
      "siteId": "reserve",
      "mapKey": "reserve",
      "method": "ecc",
      "markerSet": "base",
      "orientation": "rot0",
      "sourceFile": "reserve/reserve_base.webp",
      "siteWidth": 4701,
      "siteHeight": 2785,
      "ourWidth": 1600,
      "ourHeight": 1472,
      "crop": [
        0.01,
        0.06,
        0.63,
        0.74
      ],
      "warp": [
        [
          0.9344300627708435,
          -0.06789063662290573,
          57.35572052001953
        ],
        [
          0.2121565043926239,
          1.041054606437683,
          -183.43795776367188
        ]
      ]
    },
    "lighthouse": {
      "siteId": "lighthouse",
      "mapKey": "lighthouse",
      "method": "ecc",
      "markerSet": "base",
      "orientation": "rot90",
      "sourceFile": "lighthouse/lighthouse_base_v2.webp",
      "siteWidth": 2242,
      "siteHeight": 3892,
      "ourWidth": 1600,
      "ourHeight": 984,
      "crop": [
        0.05,
        0.08,
        0.7,
        1
      ],
      "warp": [
        [
          0.962065577507019,
          0.05259602144360542,
          10.53455924987793
        ],
        [
          -0.04400324076414108,
          1.0458167791366577,
          -4.91374397277832
        ]
      ]
    },
    "shoreline": {
      "siteId": "shoreline",
      "mapKey": "shoreline",
      "method": "ecc",
      "markerSet": "base",
      "orientation": "rot0",
      "sourceFile": "shoreline/shoreline_base.webp",
      "siteWidth": 6668,
      "siteHeight": 4567,
      "ourWidth": 1600,
      "ourHeight": 1059,
      "crop": [
        0,
        0.07,
        0.73,
        1
      ],
      "warp": [
        [
          1.1551082134246826,
          -0.08824023604393005,
          -104.52793884277344
        ],
        [
          0.03345473110675812,
          0.9008979797363281,
          36.90732955932617
        ]
      ]
    },
    "woods": {
      "siteId": "woods",
      "mapKey": "woods",
      "method": "ecc",
      "markerSet": "base",
      "orientation": "rot0",
      "sourceFile": "woods/woods_base.webp",
      "siteWidth": 6994,
      "siteHeight": 6843,
      "ourWidth": 1600,
      "ourHeight": 1543,
      "crop": [
        0.02,
        0.1,
        0.92,
        1
      ],
      "warp": [
        [
          1.009727120399475,
          0.018615053966641426,
          -34.08600997924805
        ],
        [
          -0.015034140087664127,
          1.0041773319244385,
          22.109830856323242
        ]
      ]
    },
    "streets-of-tarkov": {
      "siteId": "streets",
      "mapKey": "streets-of-tarkov",
      "method": "homography",
      "markerSet": "base",
      "orientation": "rot90-ccw (site canvas to rotated SVG)",
      "sourceFile": "streets/streets_base.webp",
      "siteWidth": 7620,
      "siteHeight": 5877,
      "ourWidth": 1600,
      "ourHeight": 1165,
      "H": [
        [
          0.0004868367690404548,
          0.31426658475938507,
          -82.16777477985825
        ],
        [
          -0.3138589524805894,
          0.00009494549516353915,
          1858.669920629578
        ],
        [
          2.2611189878770576e-7,
          1.3967795097446825e-7,
          1
        ]
      ]
    },
    "the-lab": {
      "siteId": "lab",
      "mapKey": "the-lab",
      "method": "lab-level",
      "markerSet": "base",
      "orientation": "level-2 panel placed on level-1 map",
      "sourceFile": "labs/lab_base_2.webp",
      "siteWidth": 4072,
      "siteHeight": 2560,
      "ourWidth": 1600,
      "ourHeight": 1302,
      "crop": [
        0.3,
        0.22,
        0.62,
        0.76
      ],
      "view": "rot0",
      "warp": [
        [
          1.081170916557312,
          -0.05473995581269264,
          -46.600765228271484
        ],
        [
          0.0840727835893631,
          1.144781231880188,
          -162.35870361328125
        ]
      ]
    }
  },
  "overrides": {
    "mk_customs_my5220tq_b12itsgk": [
      43,
      45
    ],
    "mk_customs_my54wtsl_yn1wm3hj": [
      42.5,
      42.5
    ],
    "mk_customs_my54usca_tytwnmsm": [
      42.8,
      43
    ],
    "mk_customs_my57jt1g_gc0ciy4l": [
      46,
      86
    ],
    "mk_customs_my58pvgz_znlvt0ml": [
      42,
      42
    ],
    "mk_customs_my58xst0_c8tjw3m0": [
      42.4,
      43.2
    ],
    "mk_customs_my58wwsj_jlt0gtpf": [
      41.8,
      42.7
    ],
    "mk_customs_my5abfur_k7l6hb14": [
      57.5,
      37.5
    ],
    "mk_ground_zero_my56dgvn_xcgb0bz9": [
      34.5,
      27
    ],
    "mk_reserve_my56x7vj_h5fiavuo": [
      32,
      58
    ],
    "mk_reserve_my56yisx_kc9f5qjj": [
      78,
      55
    ],
    "mk_reserve_my56ynrb_6czovkiv": [
      80,
      61
    ],
    "mk_reserve_my56yr92_yyfn2pd2": [
      75,
      65
    ],
    "mk_reserve_my59qrrn_gedhffdn": [
      83,
      45
    ]
  }
} as const;
