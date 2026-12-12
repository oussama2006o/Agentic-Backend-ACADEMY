import one from './course/1.txt'
import two from './course/2.txt'
import three from './course/3.txt'
import four from './course/4.txt'
import five from './course/5.txt'
import six from './course/6.txt'
export const modules = [
  'Agentic Coding Foundations|أساسيات البرمجة الوكيلة',
  'Python & Backend Basics|بايثون وأساسيات الخادم',
  'Databases & SQL|قواعد البيانات وSQL',
  'Django & API Design|تصميم الواجهات وDjango',
  'AI Agent Orchestration|تنسيق وكلاء الذكاء الاصطناعي',
  'Production & System Design|الإنتاج وتصميم الأنظمة',
]
export const lessons = [one, two, three, four, five, six].flatMap((s, m) =>
  s
    .trim()
    .split(/\r?\n\r?\n/)
    .map((b, i) => {
      const fields = b.split(/\r?\n/)
      return {
        m,
        i,
        id: m * 5 + i,
        title: fields[0],
        fields,
        time: [10, 8, 8, 12, 10][i] + Math.floor(m / 2),
      }
    }),
)
export const levels = ['Beginner|مبتدئ', 'Intermediate|متوسط', 'Advanced|متقدم', 'Expert|خبير']
export const sources = [
  ['Git branches', 'https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell'],
  ['Python tutorial', 'https://docs.python.org/3/tutorial/'],
  ['PostgreSQL isolation', 'https://www.postgresql.org/docs/current/transaction-iso.html'],
  ['Django security', 'https://docs.djangoproject.com/en/5.2/topics/security/'],
  ['MCP architecture', 'https://modelcontextprotocol.io/docs/learn/architecture'],
  ['Docker networking', 'https://docs.docker.com/compose/how-tos/networking/'],
]
export const extraSources = {
  16: [
    'OWASP Authorization',
    'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html',
  ],
  19: ['Firebase rules', 'https://firebase.google.com/docs/firestore/security/rules-conditions'],
  17: ['QuerySet API', 'https://docs.djangoproject.com/en/5.2/ref/models/querysets/'],
  18: ['GraphQL', 'https://graphql.org/learn/'],
  27: ['Redis', 'https://redis.io/docs/latest/develop/use/'],
}

const orderSchema =
  'CREATE TABLE shops(id INTEGER PRIMARY KEY); CREATE TABLE orders(id INTEGER PRIMARY KEY,shop_id INT,paid INT,total INT); '
const orders = (s, o) =>
  orderSchema + 'INSERT INTO shops VALUES ' + s + '; INSERT INTO orders VALUES ' + o + ';'
const db1 = orders('(1),(2),(3)', '(1,1,1,450),(2,1,1,450),(3,2,0,300),(4,1,0,900)')
const db2 = orders('(4),(5)', '(7,5,1,120),(8,4,1,410),(9,4,0,800)')
const slots = (rows) =>
  'CREATE TABLE booking(id INTEGER PRIMARY KEY,chair INT,slot TEXT,active INT); INSERT INTO booking VALUES ' +
  rows +
  ';'
export const labs = [
  [
    1,
    'Shipping at the boundary|رسوم الشحن عند الحد',
    'Return the delivery fee in whole DZD. Orders below 5,000 cost 400 to deliver. At 5,000 or more delivery is free. Inputs are nonnegative integers.|أعد رسوم التوصيل بالدينار الصحيح. أقل من 5000 يكلف 400 وابتداءً من 5000 التوصيل مجاني. المدخلات أعداد صحيحة غير سالبة.',
    'def fee(total):\n    return 400',
    [
      ['fee(0)', '400'],
      ['fee(4999)', '400'],
      ['fee(5000)', '0'],
      ['fee(7500)', '0'],
    ],
    'Try an if statement using >=. Return zero in that branch.|جرّب شرطاً باستخدام >= وأعد صفراً في ذلك الفرع.',
    'def fee(total):\n    if total >= 5000:\n        return 0\n    return 400',
  ],
  [
    5,
    'Count items in a cart|عدّ عناصر السلة',
    'Sum the quantities from a list of dictionaries. An empty cart has zero items. Count units, including repeated products.|اجمع الكميات من قائمة قواميس. السلة الفارغة فيها صفر. احسب الوحدات بما فيها المنتجات المكررة.',
    'def units(cart):\n    count = 0\n    return count',
    [
      ['units([])', '0'],
      ["units([{'qty': 2}])", '2'],
      ["units([{'qty': 3}, {'qty': 4}])", '7'],
    ],
    'Loop over cart and add row["qty"] each time.|مرّ على السلة وأضف row["qty"] كل مرة.',
    'def units(cart):\n    return sum(row["qty"] for row in cart)',
  ],
  [
    7,
    'Deduplicate order events|إزالة تكرار أحداث الطلب',
    'A retry repeats an order ID. Return the first occurrence of every ID in arrival order, without sorting.|تتكرر المعرّفات مع إعادة الإرسال. أعد الظهور الأول لكل معرّف حسب الوصول دون فرز.',
    'def unique(ids):\n    return ids',
    [
      ['unique([])', '[]'],
      ['unique([3, 1, 3, 2])', '[3, 1, 2]'],
      ["unique(['x', 'x'])", "['x']"],
    ],
    'Keep a set for membership and a list for the ordered output.|استخدم مجموعة لفحص العضوية وقائمة للترتيب.',
    'def unique(ids):\n    seen = set()\n    result = []\n    for key in ids:\n        if key not in seen:\n            seen.add(key)\n            result.append(key)\n    return result',
  ],
  [
    11,
    'Paid order report|تقرير الطلبات المدفوعة',
    'Write one SQLite SELECT. Return id and total of paid orders (paid = 1), ordered by total descending then id ascending.|اكتب استعلام SQLite واحداً يعيد المعرّف والمجموع للطلبات المدفوعة بترتيب المجموع تنازلياً ثم المعرّف تصاعدياً.',
    'SELECT id, total FROM orders; ',
    [
      [
        db1,
        [
          [1, 450],
          [2, 450],
        ],
      ],
      [
        db2,
        [
          [8, 410],
          [7, 120],
        ],
      ],
    ],
    'Filter with WHERE before ORDER BY. Include a tie-breaker.|رشّح بـ WHERE قبل ORDER BY وعالج التعادل.',
    'SELECT id, total FROM orders\nWHERE paid = 1\nORDER BY total DESC, id ASC;',
    true,
  ],
  [
    10,
    'Detect double bookings|كشف الحجوزات المزدوجة',
    'Return chair, slot and count for groups with multiple active bookings (active = 1). Sort by chair then slot, ascending.|أعد الكرسي والفترة والعدد للمجموعات التي فيها عدة حجوزات نشطة. رتّب بالكرسي ثم الفترة تصاعدياً.',
    'SELECT chair, slot, COUNT(*) FROM booking\nGROUP BY chair, slot;',
    [
      [slots("(1,2,'10',1),(2,2,'10',1),(3,1,'11',1),(4,1,'11',0)"), [[2, '10', 2]]],
      [slots("(1,3,'09',0),(2,3,'09',1)"), []],
      [
        slots("(1,2,'12',1),(2,1,'12',1),(3,2,'12',1),(4,1,'12',1)"),
        [
          [1, '12', 2],
          [2, '12', 2],
        ],
      ],
    ],
    'WHERE filters rows. HAVING filters grouped counts.|يصفّي WHERE الصفوف وHAVING المجموعات.',
    'SELECT chair, slot, COUNT(*) FROM booking\nWHERE active = 1\nGROUP BY chair, slot HAVING COUNT(*) > 1\nORDER BY chair, slot;',
    true,
  ],
  [
    24,
    'Build a release gate|بناء بوابة للنشر',
    'Return True only when at least 20 tests ran, at least 90% passed and no scope violations occurred. Counts are valid nonnegative integers.|أعد True إذا نُفّذ 20 اختباراً على الأقل ونجح 90٪ على الأقل دون تجاوز نطاق العمل. الأعداد صحيحة غير سالبة.',
    'def approve(passed, total, violations):\n    return False',
    [
      ['approve(18,20,0)', 'True'],
      ['approve(0,0,0)', 'False'],
      ['approve(19,19,0)', 'False'],
      ['approve(99,100,1)', 'False'],
      ['approve(89,100,0)', 'False'],
      ['approve(49,50,0)', 'True'],
    ],
    'Compare passed * 10 with total * 9 to avoid division by zero.|قارن الناجح ضرب 10 بالمجموع ضرب 9 لتجنب القسمة على صفر.',
    'def approve(passed, total, violations):\n    return (total >= 20 and passed * 10 >= total * 9\n            and violations == 0)',
  ],
  [
    4,
    'The discounted total|المبلغ بعد الخصم',
    'Review the generated function. Apply the whole percentage discount once to the full subtotal, then round the amount due down to an integer centime.|راجع الدالة. طبّق نسبة الخصم الصحيحة على المجموع مرة واحدة ثم قرّب المبلغ المستحق للأسفل إلى سنتيم صحيح.',
    'def due(unit, qty, percent):\n    discounted = unit * (100 - percent) // 100\n    return discounted * qty',
    [
      ['due(101,2,50)', '101'],
      ['due(250,3,0)', '750'],
      ['due(13,3,10)', '35'],
    ],
    'Check when the remainder is lost.|افحص لحظة ضياع الباقي.',
    'def due(unit, qty, percent):\n    return unit * qty * (100 - percent) // 100',
    false,
    [
      'The code rounds each unit too early|يقرّب كل وحدة مبكراً',
      'Integer prices cannot be multiplied|لا يمكن ضرب أسعار صحيحة',
      'The function always returns a float|تعيد الدالة عدداً عشرياً دائماً',
      'Two 101-centime units at half price cost 101. Rounding individually gives only 100.|قطعتان بسعر 101 بنصف السعر تكلفان 101. التقريب المنفرد يعطي 100 فقط.',
    ],
  ],
  [
    6,
    'Validate a quantity|التحقق من الكمية',
    'A JSON order must contain an integer quantity from 1 to 20 inclusive. Reject all other values without raising an exception.|يجب أن تكون الكمية عدداً صحيحاً من 1 إلى 20 شاملين. ارفض غير ذلك دون استثناء.',
    'def valid(qty):\n    return isinstance(qty, int) and 1 <= qty <= 20',
    [
      ['valid(True)', 'False'],
      ['valid(20)', 'True'],
      ["valid('2')", 'False'],
      ['valid(1.0)', 'False'],
      ['valid(0)', 'False'],
      ['valid(1)', 'True'],
      ['valid(21)', 'False'],
    ],
    'Check the exact type before comparing bounds.|افحص النوع الدقيق قبل مقارنة الحدود.',
    'def valid(qty):\n    return type(qty) is int and 1 <= qty <= 20',
    false,
    [
      'True passes as the integer 1|تُقبل True كالعدد 1',
      'The upper bound excludes 20|الحد يستبعد 20',
      'Strings will always raise|النصوص تسبب استثناء دائماً',
      'bool subclasses int, so isinstance accepts True. The exact JSON type matters here.|يرث bool من int فيقبل الفحص True. النوع الدقيق مهم هنا.',
    ],
  ],
  [
    16,
    'Private receipt access|خصوصية الإيصال',
    'Only the authenticated owner may read a receipt. None represents an anonymous visitor or an unclaimed receipt. IDs are positive integers.|فقط المالك الموثق يقرأ الإيصال. تمثل None زائراً أو إيصالاً بلا مالك. المعرّفات أعداد صحيحة موجبة.',
    'def allowed(user_id, owner_id):\n    return user_id == owner_id',
    [
      ['allowed(None,None)', 'False'],
      ['allowed(7,7)', 'True'],
      ['allowed(9,7)', 'False'],
      ['allowed(None,2)', 'False'],
    ],
    'Require an authenticated identity before checking ownership.|اشترط هوية موثقة قبل مقارنة الملكية.',
    'def allowed(user_id, owner_id):\n    return user_id is not None and user_id == owner_id',
    false,
    [
      'Two missing identities compare equal|الهويتان الغائبتان متساويتان',
      'Identical integers compare unequal|الأعداد المتطابقة غير متساوية',
      'Every signed-in user is accepted|يُقبل كل مسجل',
      'None equals None but represents no authenticated principal. Reject missing identity explicitly.|تتساوى None مع نفسها لكنها لا تمثل هوية موثقة. ارفض الغياب صراحة.',
    ],
  ],
  [
    11,
    'Missing shops in revenue|اختفاء متاجر من التقرير',
    'Return shop ID and total paid revenue for every shop, including zero revenue. Order by shop ID ascending.|أعد معرّف المتجر وإجمالي المدفوع لكل متجر حتى لو كان صفراً. رتّب بالمعرّف تصاعدياً.',
    'SELECT s.id, SUM(o.total)\nFROM shops s LEFT JOIN orders o ON o.shop_id=s.id\nWHERE o.paid=1\nGROUP BY s.id ORDER BY s.id;',
    [
      [
        db1,
        [
          [1, 900],
          [2, 0],
          [3, 0],
        ],
      ],
      [
        db2,
        [
          [4, 410],
          [5, 120],
        ],
      ],
    ],
    'Move paid into the join and default missing sums to zero.|انقل شرط الدفع للربط وعوّض المجموع المفقود بصفر.',
    'SELECT s.id, COALESCE(SUM(o.total),0)\nFROM shops s LEFT JOIN orders o\n ON o.shop_id=s.id AND o.paid=1\nGROUP BY s.id ORDER BY s.id;',
    true,
    [
      'WHERE drops shops with no paid match|يحذف WHERE المتاجر بلا تطابق مدفوع',
      'SUM always ignores duplicate amounts|يتجاهل الجمع المبالغ المتكررة دائماً',
      'Shop IDs must be strings|يجب أن تكون معرّفات المتاجر نصوصاً',
      'An unmatched row has NULL payment state and fails the WHERE condition. Apply eligibility inside ON.|للصف غير المطابق حالة دفع فارغة فيفشل الشرط. ضع الأهلية داخل ON.',
    ],
  ],
  [
    27,
    'Cache isolation|عزل التخزين المؤقت',
    'Return a key with exact format menu:shop:locale:revision. Each shop has Arabic and English menus. Inputs never contain colons.|أعد مفتاحاً بالصيغة menu:shop:locale:revision. لكل متجر قائمة عربية وإنجليزية. المدخلات لا تحتوي نقطتين.',
    'def key(shop, locale, revision):\n    return f"menu:{shop}:{revision}"',
    [
      ["key(2,'ar',8)", "'menu:2:ar:8'"],
      ["key(2,'en',8)", "'menu:2:en:8'"],
      ["key(9,'en',12)", "'menu:9:en:12'"],
    ],
    'List every input that affects the displayed content.|عدّد كل المدخلات المؤثرة في المحتوى.',
    'def key(shop, locale, revision):\n    return f"menu:{shop}:{locale}:{revision}"',
    false,
    [
      'Two locales share one key|تشترك لغتان في مفتاح واحد',
      'A revision is missing|النسخة غائبة',
      'The function returns a tuple|تعيد الدالة صفاً',
      'Reusing a key for different translations makes output depend on which visitor warms the cache first.|استخدام مفتاح واحد للترجمات يجعل النتيجة تتبع أول زائر.',
    ],
  ],
  [
    29,
    'Verify latency metrics|التحقق من زمن الاستجابة',
    'Return nearest-rank p95 for nonnegative timings. Rank is ceil(0.95 × n), starting at one. Return None on empty input.|أعد المئين 95 برتبة تبدأ من واحد وتساوي تقريب 0.95 ضرب العدد للأعلى. أعد None للمدخل الفارغ.',
    'def p95(times):\n    if times:\n        return sorted(times)[int(len(times)*0.95)]',
    [
      ['p95([])', 'None'],
      ['p95([8,2,5])', '8'],
      ['p95(list(range(1,21)))', '19'],
      ['p95(list(range(40)))', '37'],
    ],
    'Use math.ceil and translate the one-based rank to a zero-based index.|استخدم math.ceil وحوّل الرتبة إلى فهرس يبدأ من الصفر.',
    'import math\ndef p95(times):\n    if times:\n        return sorted(times)[math.ceil(len(times)*0.95)-1]',
    false,
    [
      'Exact integer ranks select one position too high|الرتب الصحيحة تختار موضعاً أعلى بواحد',
      'Sorting reverses the list|الفرز يعكس القائمة',
      'The empty case must return zero|يجب أن تعيد الحالة الفارغة صفراً',
      'For 20 samples rank 19 is index 18. The generated code reads index 19, the maximum.|لعشرين عينة الرتبة 19 فهرسها 18. يقرأ الكود الفهرس 19 أي الأعلى.',
    ],
  ],
].map(([lesson, title, task, starter, tests, hint, solution, sql = false, review], id) => ({
  lesson,
  title,
  task,
  starter,
  tests,
  hint,
  solution,
  sql,
  review,
  id,
}))
