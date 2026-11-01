/**
 * Interactives the model wrote in the kit prototype (#224, `prototype/interactives-kit`
 * fixtures/runs.json), as raw model output. Each gains the `description` the shipped
 * kit requires; nothing else is changed.
 */

/** Fact 1, derivative as a limit: passes. */
export const derivative: Record<string, unknown> = {
  "kind": "plot",
  "title": "Closing the gap between two points",
  "description": "A graph of y = x squared with a line through two points on it. Sliding h moves the second point closer to the first.",
  "caption": "Curve y = x^2 at x = 1. Slide h toward 0 to watch the secant line approach the tangent.",
  "x": {
    "label": "x",
    "min": -0.5,
    "max": 3.5
  },
  "y": {
    "label": "y",
    "min": -1,
    "max": 9
  },
  "params": [
    {
      "name": "h",
      "label": "gap h",
      "min": 0.05,
      "max": 2,
      "step": 0.05,
      "value": 1.5,
      "unit": null
    }
  ],
  "curves": [
    {
      "expr": "x^2",
      "label": "f(x) = x^2",
      "tone": "living",
      "dashed": false
    },
    {
      "expr": "1 + (2 + h)*(x - 1)",
      "label": "line through both points",
      "tone": "ember",
      "dashed": false
    },
    {
      "expr": "1 + 2*(x - 1)",
      "label": "true tangent (slope = 2)",
      "tone": "clay",
      "dashed": true
    }
  ],
  "markers": [
    {
      "x": 1,
      "y": 1,
      "label": "(1, f(1))",
      "tone": "living"
    },
    {
      "x": "1 + h",
      "y": "(1 + h)^2",
      "label": "(1+h, f(1+h))",
      "tone": "ember"
    }
  ],
  "readouts": [
    {
      "label": "secant slope",
      "expr": "2 + h",
      "unit": null,
      "digits": 2
    },
    {
      "label": "gap h",
      "expr": "h",
      "unit": null,
      "digits": 2
    }
  ]
};

/** Fact 7, price ceiling: passes. */
export const rentCap: Record<string, unknown> = {
  "kind": "plot",
  "title": "Supply and Demand under a Rent Ceiling",
  "description": "Supply and demand lines with a dashed rent cap. Sliding the cap moves dots where it meets each line.",
  "caption": "When rent is capped below equilibrium ($1200), demand rises but available supply shrinks.",
  "x": {
    "label": "Apartments (thousands)",
    "min": 0,
    "max": 100
  },
  "y": {
    "label": "Monthly rent ($)",
    "min": 400,
    "max": 2000
  },
  "params": [
    {
      "name": "cap",
      "label": "Rent Ceiling",
      "min": 600,
      "max": 1400,
      "step": 50,
      "value": 800,
      "unit": "$"
    }
  ],
  "curves": [
    {
      "expr": "400 + 16*x",
      "label": "Supply (Landlords)",
      "tone": "ember",
      "dashed": false
    },
    {
      "expr": "2000 - 16*x",
      "label": "Demand (Tenants)",
      "tone": "living",
      "dashed": false
    },
    {
      "expr": "cap",
      "label": "Rent Cap",
      "tone": "dusk",
      "dashed": true
    }
  ],
  "markers": [
    {
      "x": "max(0, (cap - 400)/16)",
      "y": "cap",
      "label": "Supplied",
      "tone": "ember"
    },
    {
      "x": "min(100, (2000 - cap)/16)",
      "y": "cap",
      "label": "Demanded",
      "tone": "living"
    }
  ],
  "readouts": [
    {
      "label": "Flats supplied",
      "expr": "round(max(0, (cap - 400)/16))",
      "unit": "k",
      "digits": 0
    },
    {
      "label": "Flats demanded",
      "expr": "round(min(100, (2000 - cap)/16))",
      "unit": "k",
      "digits": 0
    },
    {
      "label": "Shortage",
      "expr": "max(0, round(min(100, (2000 - cap)/16) - max(0, (cap - 400)/16)))",
      "unit": "k",
      "digits": 0
    }
  ]
};

/** Fact 4, pendulum period: the no-op mass slider. Mass changes nothing on the chart and the teaching does not name it as the contrast. */
export const pendulumMass: Record<string, unknown> = {
  "kind": "plot",
  "title": "Swing Period vs. Length",
  "description": "A graph of a pendulum's period against its length, with a dot for your pendulum. Sliders set the length and the mass.",
  "caption": "Period T = 2 * pi * sqrt(L / 9.8). Mass has no place in the formula.",
  "x": {
    "label": "Length L (m)",
    "min": 0,
    "max": 4
  },
  "y": {
    "label": "Period T (s)",
    "min": 0,
    "max": 5
  },
  "params": [
    {
      "name": "m",
      "label": "Bob Mass",
      "min": 0.5,
      "max": 5,
      "step": 0.5,
      "value": 1,
      "unit": "kg"
    },
    {
      "name": "L",
      "label": "Length",
      "min": 0.25,
      "max": 3.5,
      "step": 0.25,
      "value": 1,
      "unit": "m"
    }
  ],
  "curves": [
    {
      "expr": "2 * pi * sqrt(x / 9.8)",
      "label": "Period T(L)",
      "tone": "living",
      "dashed": false
    }
  ],
  "markers": [
    {
      "x": "L",
      "y": "2 * pi * sqrt(L / 9.8)",
      "label": "Your pendulum",
      "tone": "ember"
    }
  ],
  "readouts": [
    {
      "label": "Mass",
      "expr": "m",
      "unit": "kg",
      "digits": 1
    },
    {
      "label": "Period",
      "expr": "2 * pi * sqrt(L / 9.8)",
      "unit": "s",
      "digits": 2
    }
  ]
};

/** Fact 3, tilt and seasons: the off-canvas beam. At the default angle the beam's polygon runs off the left of the canvas. */
export const seasonsBeam: Record<string, unknown> = {
  "kind": "figure",
  "title": "Sunbeam Concentration vs. Ground Angle",
  "description": "A beam of sunlight hitting flat ground. Sliding the angle changes how wide the lit patch is.",
  "caption": "The incoming beam is always 40 units wide. Tilting the surface changes how much ground that same energy must cover.",
  "width": 300,
  "height": 220,
  "params": [
    {
      "name": "a",
      "label": "Sun elevation angle",
      "min": 20,
      "max": 90,
      "step": 5,
      "value": 30,
      "unit": "°"
    }
  ],
  "shapes": [
    {
      "type": "line",
      "x1": 20,
      "y1": 180,
      "x2": 280,
      "y2": 180,
      "tone": "ink",
      "dashed": false,
      "arrow": false
    },
    {
      "type": "polygon",
      "points": [
        [
          "150 - 20 / sin(a * pi / 180)",
          180
        ],
        [
          "150 + 20 / sin(a * pi / 180)",
          180
        ],
        [
          "150 + 20 / sin(a * pi / 180) - 150 * cos(a * pi / 180)",
          "180 - 150 * sin(a * pi / 180)"
        ],
        [
          "150 - 20 / sin(a * pi / 180) - 150 * cos(a * pi / 180)",
          "180 - 150 * sin(a * pi / 180)"
        ]
      ],
      "tone": "ember",
      "fill": true
    },
    {
      "type": "line",
      "x1": "150 - 20 / sin(a * pi / 180)",
      "y1": 180,
      "x2": "150 + 20 / sin(a * pi / 180)",
      "y2": 180,
      "tone": "living",
      "dashed": false,
      "arrow": false
    },
    {
      "type": "text",
      "x": 20,
      "y": 200,
      "text": "Ground surface",
      "tone": "ink"
    }
  ],
  "readouts": [
    {
      "label": "Lit footprint width",
      "expr": "40 / sin(a * pi / 180)",
      "unit": "px",
      "digits": 1
    },
    {
      "label": "Energy intensity",
      "expr": "sin(a * pi / 180)",
      "unit": "x",
      "digits": 2
    }
  ]
};

/** Fact 6, binary search: passes. */
export const binarySearch: Record<string, unknown> = {
  "kind": "stepper",
  "title": "Searching for 42 in a sorted list",
  "description": "Fifteen sorted numbers. Each step looks at the middle and rules out half.",
  "caption": "Each look inspects the midpoint and cuts out half the candidates.",
  "layout": "row",
  "columns": null,
  "states": [
    {
      "note": "Look 1: Check midpoint 27. 42 is higher, so rule out the entire left half.",
      "items": [
        {
          "label": "2",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "5",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "9",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "13",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "18",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "21",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "24",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "27",
          "sub": "mid",
          "mark": "focus"
        },
        {
          "label": "33",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "39",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "42",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "55",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "68",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "74",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "81",
          "sub": null,
          "mark": "plain"
        }
      ]
    },
    {
      "note": "Look 2: Check midpoint 55 of the remaining right half. 42 is lower.",
      "items": [
        {
          "label": "2",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "5",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "9",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "13",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "18",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "21",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "24",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "27",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "33",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "39",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "42",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "55",
          "sub": "mid",
          "mark": "focus"
        },
        {
          "label": "68",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "74",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "81",
          "sub": null,
          "mark": "plain"
        }
      ]
    },
    {
      "note": "Look 3: Only 33, 39, 42 remain. Midpoint is 39. 42 is higher.",
      "items": [
        {
          "label": "2",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "5",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "9",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "13",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "18",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "21",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "24",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "27",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "33",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "39",
          "sub": "mid",
          "mark": "focus"
        },
        {
          "label": "42",
          "sub": null,
          "mark": "plain"
        },
        {
          "label": "55",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "68",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "74",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "81",
          "sub": null,
          "mark": "out"
        }
      ]
    },
    {
      "note": "Look 4: Found 42 in just 4 comparisons.",
      "items": [
        {
          "label": "2",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "5",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "9",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "13",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "18",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "21",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "24",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "27",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "33",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "39",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "42",
          "sub": "found",
          "mark": "done"
        },
        {
          "label": "55",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "68",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "74",
          "sub": null,
          "mark": "out"
        },
        {
          "label": "81",
          "sub": null,
          "mark": "out"
        }
      ]
    }
  ]
};

/** Fact 10, Aa x Aa: a 2 by 2 grid stepper that passes. */
export const punnett: Record<string, unknown> = {
  "kind": "stepper",
  "title": "Punnett Square for Two Carriers (Aa × Aa)",
  "description": "A two by two Punnett square filled one cell at a time.",
  "caption": "Each parent randomly donates either allele 'A' or 'a'.",
  "layout": "grid",
  "columns": 2,
  "states": [
    {
      "note": "Possibility 1: Child inherits 'A' from mom and 'A' from dad.",
      "items": [
        {
          "label": "AA",
          "sub": "dominant (no trait)",
          "mark": "focus"
        },
        {
          "label": "?",
          "sub": "unfilled",
          "mark": "plain"
        },
        {
          "label": "?",
          "sub": "unfilled",
          "mark": "plain"
        },
        {
          "label": "?",
          "sub": "unfilled",
          "mark": "plain"
        }
      ]
    },
    {
      "note": "Possibility 2: Child inherits 'A' from mom and 'a' from dad. The dominant 'A' masks 'a'.",
      "items": [
        {
          "label": "AA",
          "sub": "dominant (no trait)",
          "mark": "done"
        },
        {
          "label": "Aa",
          "sub": "carrier (no trait)",
          "mark": "focus"
        },
        {
          "label": "?",
          "sub": "unfilled",
          "mark": "plain"
        },
        {
          "label": "?",
          "sub": "unfilled",
          "mark": "plain"
        }
      ]
    },
    {
      "note": "Possibility 3: Child inherits 'a' from mom and 'A' from dad. Again, 'A' masks 'a'.",
      "items": [
        {
          "label": "AA",
          "sub": "dominant (no trait)",
          "mark": "done"
        },
        {
          "label": "Aa",
          "sub": "carrier (no trait)",
          "mark": "done"
        },
        {
          "label": "aA",
          "sub": "carrier (no trait)",
          "mark": "focus"
        },
        {
          "label": "?",
          "sub": "unfilled",
          "mark": "plain"
        }
      ]
    },
    {
      "note": "Possibility 4: Both parents pass their hidden 'a'. With no dominant allele, the trait shows!",
      "items": [
        {
          "label": "AA",
          "sub": "dominant (no trait)",
          "mark": "done"
        },
        {
          "label": "Aa",
          "sub": "carrier (no trait)",
          "mark": "done"
        },
        {
          "label": "aA",
          "sub": "carrier (no trait)",
          "mark": "done"
        },
        {
          "label": "aa",
          "sub": "shows recessive trait",
          "mark": "focus"
        }
      ]
    }
  ]
};

/** Fact 12, Japanese SOV: a two-state stepper, which the kit no longer allows. */
export const wordOrder: Record<string, unknown> = {
  "kind": "stepper",
  "title": "Sentence Word Order",
  "description": "An English sentence, then the same sentence in Japanese, with the verb highlighted.",
  "caption": "Compare where the action lands in English versus Japanese.",
  "layout": "row",
  "columns": null,
  "states": [
    {
      "note": "English puts the verb in the middle (Subject - Verb - Object).",
      "items": [
        {
          "label": "I",
          "sub": "Subject",
          "mark": "plain"
        },
        {
          "label": "eat",
          "sub": "Verb",
          "mark": "focus"
        },
        {
          "label": "sushi",
          "sub": "Object",
          "mark": "plain"
        }
      ]
    },
    {
      "note": "Japanese pushes the verb to the end (Subject - Object - Verb).",
      "items": [
        {
          "label": "watashi",
          "sub": "Subject (I)",
          "mark": "plain"
        },
        {
          "label": "sushi",
          "sub": "Object (sushi)",
          "mark": "plain"
        },
        {
          "label": "tabemasu",
          "sub": "Verb (eat)",
          "mark": "focus"
        }
      ]
    }
  ]
};

/** Fact 11, Spanish agreement: a match that passes the code checks. */
export const agreement: Record<string, unknown> = {
  "kind": "sortOrMatch",
  "title": "Matching Nouns and Adjectives",
  "description": "Four Spanish noun phrases to match with the form of negro that agrees with each.",
  "prompt": "Match each noun phrase with the form of the adjective that agrees with it:",
  "mode": "match",
  "order": null,
  "pairs": [
    {
      "left": "el gato (masculine singular)",
      "right": "negro"
    },
    {
      "left": "la casa (feminine singular)",
      "right": "negra"
    },
    {
      "left": "los gatos (masculine plural)",
      "right": "negros"
    },
    {
      "left": "las casas (feminine plural)",
      "right": "negras"
    }
  ],
  "explain": "Because 'casas' is feminine and plural, 'negro' changes both its vowel (-a) and adds an -s to become 'negras'."
};
