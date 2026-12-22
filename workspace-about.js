function renderWorkspaceAbout(container, language) {
  const heading = language === "ar" ? "حول M.AI" : "About M.AI";
  const subtitle = language === "ar" ? "المشروع وصاحبه والأفكار وراءه." : "The project and the person behind M.AI.";
  container.innerHTML = `<div class="workspace-about">
    <header class="workspace-about-hero">
      <span class="about-hero-icon">${workspaceIcon("info")}</span>
      <div><p class="design-eyebrow">${w("INFINITE LEARNING")}</p><h1>${heading}</h1><p>${subtitle}</p></div>
    </header>
    <article class="workspace-about-body">${WORKSPACE_ABOUT_MARKUP}</article>
  </div>`;
  const headings = {
    aboutFounder:["About the Founder", "عن المؤسس"],
    aboutCapabilities:["What M.AI Can Do", "ما الذي يستطيع M.AI فعله؟"],
    howWorks:["How M.AI Works", "كيف يعمل M.AI"],
    reasoning:["Intelligent Reasoning", "الاستدلال الذكي"],
    toolIntegration:["Tool Integration", "تكامل الأدوات"],
    knowledgeBooks:["Knowledge & Books", "المعرفة والكتب"],
    programmingLearning:["Programming & Learning", "البرمجة والتعلّم"],
    voiceInteraction:["Voice Interaction", "التفاعل الصوتي"],
    technology:["The Technology Behind It", "التقنيات المستخدمة"],
    futureVision:["Future Vision", "الرؤية المستقبلية"]
  };
  const body = container.querySelector(".workspace-about-body");
  body.querySelectorAll("[data-i18n]").forEach(element => {
    const pair = headings[element.dataset.i18n];
    if (pair) element.textContent = pair[language === "ar" ? 1 : 0];
  });
  body.querySelectorAll(".about-founder-name, p").forEach((element, index) => {
    if (language === "ar" && WORKSPACE_ABOUT_TEXT.arOverrides[index]) {
      element.textContent = WORKSPACE_ABOUT_TEXT.arOverrides[index];
      element.lang = "ar";
      element.dir = "rtl";
    } else if (language === "en" && WORKSPACE_ABOUT_TEXT.en[index]) {
      element.textContent = WORKSPACE_ABOUT_TEXT.en[index];
      element.lang = "en";
      element.dir = "ltr";
    }
  });
}

const WORKSPACE_ABOUT_TEXT = {
  arOverrides: {
    0: "محمد عبدالله — المؤسس والمبدع",
    6: "M.AI — أكثر من مجرد مساعد ذكي.",
    29: "M.AI مشروع يتطور باستمرار، وهذه جزء من فكرته.",
    30: "صُنع بدافع الفضول، ويقوده الابتكار.",
    31: "M.AI — يتطور دائمًا."
  },
  en: [
    "Mohamed Abdullah — Founder & Creator",
    "I’m Mohamed Abdullah, and I’m interested in programming, technology, and artificial intelligence. I enjoy understanding how systems work and how an idea can become a real project through programming, experimentation, and development.",
    "My interest goes beyond using technology. I also want to understand what happens behind the scenes and how to build tools and systems that solve real problems and make tasks easier.",
    "I’m currently focusing on artificial intelligence, machine learning, and software engineering. I’m learning these fields through building projects and trying different technologies.",
    "For me, the best part of programming is starting with a simple idea and seeing it become something real that you can use and improve.",
    "That’s exactly what led me to start M.AI.",
    "M.AI — More Than an AI Assistant.",
    "M.AI is a personal AI project that I design and develop. It began with a simple question. Why should an intelligent assistant only be a place to ask questions and receive answers when it could do much more?",
    "My goal is to build an assistant that understands requests, approaches tasks logically, and uses the right tools and sources to produce useful results.",
    "That’s why I’m developing M.AI as an integrated system.",
    "The idea is to let people interact naturally, whether they’re asking about a topic, learning something new, writing code, looking for information, or working through a multistep task.",
    "M.AI can approach requests in different ways depending on the task.",
    "The goal is for M.AI to understand the conversation, analyze the request, and choose appropriate steps, especially when a task needs more than a direct answer.",
    "An important part of the project is connecting M.AI to tools that expand its capabilities, such as web search, calculations, information retrieval, and reading content from different sources.",
    "The assistant can draw on suitable tools when a task calls for them.",
    "I’m interested in giving the project access to specialized knowledge sources, especially in programming and technology.",
    "I’m working on making technical books and references available so M.AI can consult relevant material when explaining concepts and answering technical questions.",
    "Programming and learning are central to M.AI. The goal is to help people understand code, explore concepts, work through programming problems, and find suitable solutions.",
    "I also want it to help people understand what the code does and why an approach may be suitable.",
    "Voice interaction is an important part of the experience I’m developing. I want people to be able to speak with M.AI and receive spoken replies.",
    "The goal is a natural, easy interaction with voice as a core part of the experience.",
    "Developing M.AI also involves building the system that runs it, connecting its parts, and designing the user experience.",
    "I use technologies such as Python, JavaScript, APIs, and n8n to develop and connect the project’s components.",
    "I care about keeping the M.AI interface simple, fast, clear, and comfortable to use.",
    "For me, the quality of the project also depends on ease of use, responsiveness, and its ability to deliver useful results.",
    "M.AI is an ongoing project that I keep learning from, experimenting with, and developing. There are still many ideas I’d like to explore.",
    "The long-term goal is a system that actively helps complete tasks, works with different tools, and supports people across fields in one integrated experience.",
    "I want each feature to have a clear purpose and add real value to the experience.",
    "I also want to stay in control of how the project develops, try new ideas, and add capabilities as the project needs them.",
    "M.AI is a work in progress, and that’s part of the idea.",
    "Built with curiosity. Driven by innovation.",
    "M.AI — Always evolving."
  ]
};

const WORKSPACE_ABOUT_MARKUP = "\n        <section class=\"about-section\" aria-labelledby=\"aboutFounderHeading\">\n          <h3 id=\"aboutFounderHeading\" data-i18n=\"aboutFounder\">About the Founder</h3>\n          <h4 class=\"about-founder-name\" lang=\"ar\" dir=\"rtl\">محمد عبدالله — <span dir=\"ltr\">Founder &amp; Creator</span></h4>\n          <p lang=\"ar\" dir=\"rtl\">أنا محمد عبدالله، مهتم بالبرمجة والتكنولوجيا والذكاء الاصطناعي. بحب أفهم الأنظمة بتشتغل إزاي، وإزاي ممكن أحوّل فكرة لمشروع حقيقي من خلال البرمجة والتجربة والتطوير.</p>\n          <p lang=\"ar\" dir=\"rtl\">اهتمامي مش مقتصر على استخدام التكنولوجيا، لكن كمان على فهم اللي بيحصل وراها، وإزاي أقدر أبني أدوات وأنظمة تحل مشاكل فعلية وتسهّل تنفيذ المهام.</p>\n          <p lang=\"ar\" dir=\"rtl\">حاليًا بوجّه اهتمامي بشكل أكبر لمجالات <strong dir=\"ltr\">Artificial Intelligence, Machine Learning &amp; Software Engineering</strong>. وبحاول أتعلم المجالات دي بشكل عملي، من خلال بناء المشاريع وتجربة التقنيات المختلفة، مش مجرد دراسة النظريات.</p>\n          <p lang=\"ar\" dir=\"rtl\">بالنسبة لي، أجمل جزء في البرمجة هو إنك تبدأ بفكرة بسيطة، وبعد شوية من التفكير والتجربة تقدر تشوفها بتتحول لحاجة حقيقية تقدر تستخدمها وتطوّرها.</p>\n          <p lang=\"ar\" dir=\"rtl\">وده بالضبط اللي خلاني أبدأ <strong dir=\"ltr\">M.AI</strong>.</p>\n        </section>\n\n        <section class=\"about-section\" aria-labelledby=\"aboutCapabilitiesHeading\">\n          <h3 id=\"aboutCapabilitiesHeading\" data-i18n=\"aboutCapabilities\">What M.AI Can Do</h3>\n          <p dir=\"ltr\"><strong>M.AI — More Than an AI Assistant.</strong></p>\n          <p lang=\"ar\" dir=\"rtl\"><strong dir=\"ltr\">M.AI</strong> مشروع ذكاء اصطناعي شخصي أنا اللي بصمّمه وبطوّره. بدأت الفكرة من تساؤل بسيط: ليه المساعدات الذكية تكون مجرد مكان بتسأل فيه وتستقبل إجابة، مع إن فيه إمكانيات أكبر بكتير ممكن تتعمل؟</p>\n          <p lang=\"ar\" dir=\"rtl\">كان هدفي إني أبني مساعد مش بس يعرف يجاوب على الأسئلة، لكن يقدر يفهم المطلوب، يتعامل مع المهام بشكل منطقي، ويستخدم الأدوات والمصادر المناسبة علشان يوصل لنتيجة مفيدة.</p>\n          <p lang=\"ar\" dir=\"rtl\">عشان كده، بشتغل على تطوير <strong dir=\"ltr\">M.AI</strong> كنظام متكامل، مش مجرد واجهة شات متصلة بنموذج ذكاء اصطناعي.</p>\n          <p lang=\"ar\" dir=\"rtl\">الفكرة الأساسية إن المستخدم يقدر يتعامل معاه بشكل طبيعي، سواء بيسأل عن موضوع معين، بيتعلم حاجة جديدة، بيكتب كود، بيدوّر على معلومات، أو محتاج مساعدة في مهمة متعددة الخطوات.</p>\n          <h4 data-i18n=\"howWorks\">How M.AI Works</h4>\n          <p lang=\"ar\" dir=\"rtl\">الفكرة إن <strong dir=\"ltr\">M.AI</strong> يقدر يتعامل مع الطلبات بأكتر من طريقة، حسب طبيعة كل مهمة.</p>\n          <h4 data-i18n=\"reasoning\">Intelligent Reasoning</h4>\n          <p lang=\"ar\" dir=\"rtl\">بدل ما يتعامل مع كل سؤال بنفس الطريقة، الهدف إنه يفهم سياق المحادثة، ويحلل المطلوب، ويحدد إيه الخطوات المناسبة للتعامل معاه. خصوصًا في المهام اللي محتاجة أكتر من مجرد إجابة مباشرة.</p>\n          <h4 data-i18n=\"toolIntegration\">Tool Integration</h4>\n          <p lang=\"ar\" dir=\"rtl\">من أهم أجزاء المشروع ربط <strong dir=\"ltr\">M.AI</strong> بأدوات خارجية تقدر توسّع قدراته. زي البحث على الإنترنت، إجراء الحسابات، الوصول للمعلومات، وقراءة المحتوى من مصادر مختلفة.</p>\n          <p lang=\"ar\" dir=\"rtl\">الفكرة إن المساعد مش لازم يعتمد على المعلومات اللي عنده بس، لكنه يقدر يستعين بالأدوات المناسبة لما المهمة تحتاج كده.</p>\n          <h4 data-i18n=\"knowledgeBooks\">Knowledge &amp; Books</h4>\n          <p lang=\"ar\" dir=\"rtl\">من الحاجات اللي مهتم أضيفها للمشروع قدرته على التعامل مع مصادر معرفية متخصصة، خصوصًا في البرمجة والتكنولوجيا.</p>\n          <p lang=\"ar\" dir=\"rtl\">بشتغل على إتاحة مجموعة من الكتب والمراجع التقنية للمساعد، بحيث يقدر يرجع للمحتوى المناسب ويستخدمه في شرح المفاهيم والإجابة عن الأسئلة التقنية بشكل أكثر ارتباطًا بالمصدر.</p>\n          <h4 data-i18n=\"programmingLearning\">Programming &amp; Learning</h4>\n          <p lang=\"ar\" dir=\"rtl\">البرمجة والتعلّم من المجالات الأساسية اللي بوجّه <strong dir=\"ltr\">M.AI</strong> ليها. الهدف إنه يساعد في فهم الأكواد، شرح المفاهيم، التعامل مع المشاكل البرمجية، والبحث عن حلول مناسبة.</p>\n          <p lang=\"ar\" dir=\"rtl\">مش مجرد إنه يديك كود وخلاص، لكن كمان يساعدك تفهم الكود بيعمل إيه وليه الطريقة دي ممكن تكون مناسبة.</p>\n          <h4 data-i18n=\"voiceInteraction\">Voice Interaction</h4>\n          <p lang=\"ar\" dir=\"rtl\">التفاعل الصوتي جزء مهم من التجربة اللي بشتغل عليها. عايز المستخدم يقدر يتكلم مع <strong dir=\"ltr\">M.AI</strong> بدل ما يكون مضطر يكتب كل حاجة، وفي نفس الوقت يقدر يستقبل الردود بشكل صوتي.</p>\n          <p lang=\"ar\" dir=\"rtl\">الهدف إن التفاعل يكون طبيعي وسهل، وإن الصوت يكون جزء أساسي من تجربة الاستخدام، مش مجرد إضافة شكلية.</p>\n          <h4 data-i18n=\"technology\">The Technology Behind It</h4>\n          <p lang=\"ar\" dir=\"rtl\">تطوير <strong dir=\"ltr\">M.AI</strong> مش مقتصر على جانب الذكاء الاصطناعي بس. فيه اهتمام كمان ببناء النظام اللي بيشغّله، وطريقة اتصال أجزائه ببعض، وتجربة المستخدم نفسها.</p>\n          <p lang=\"ar\" dir=\"rtl\">بستخدم تقنيات زي <strong dir=\"ltr\">Python, JavaScript, APIs &amp; n8n</strong> في تطوير وربط أجزاء المشروع المختلفة.</p>\n          <p lang=\"ar\" dir=\"rtl\">وباهتم إن واجهة <strong dir=\"ltr\">M.AI</strong> تكون بسيطة وسريعة، وإن التعامل معاها يكون واضح ومريح، من غير تعقيدات ملهاش لازمة.</p>\n          <p lang=\"ar\" dir=\"rtl\">بالنسبة لي، جودة المشروع مش بتتقاس بقدرات الذكاء الاصطناعي بس، لكن كمان بمدى سهولة استخدامه، وسرعة استجابته، وقدرته على تقديم نتيجة مفيدة فعلًا.</p>\n        </section>\n\n        <section class=\"about-section\" aria-labelledby=\"aboutVisionHeading\">\n          <h3 id=\"aboutVisionHeading\" data-i18n=\"futureVision\">Future Vision</h3>\n          <p lang=\"ar\" dir=\"rtl\"><strong dir=\"ltr\">M.AI</strong> لسه مشروع بتعلم وبجرب وبطوره باستمرار، ولسه فيه أفكار وإمكانيات كتير عايز أشتغل عليها.</p>\n          <p lang=\"ar\" dir=\"rtl\">الهدف على المدى البعيد إنه يتطور من مساعد ذكي بيجاوب على الأسئلة لنظام يقدر يشارك بشكل فعلي في إنجاز المهام، ويتعامل مع أدوات مختلفة، ويساعد المستخدم في مجالات متعددة من خلال تجربة واحدة متكاملة.</p>\n          <p lang=\"ar\" dir=\"rtl\">مش عايز أضيف مميزات لمجرد إن شكلها متطور، لكن عايز كل جزء في المشروع يكون ليه وظيفة واضحة ويضيف قيمة حقيقية للتجربة.</p>\n          <p lang=\"ar\" dir=\"rtl\">وفي نفس الوقت، عايز أفضل قادر أتحكم في طريقة تطويره، وأجرّب أفكار جديدة، وأضيف إمكانيات حسب احتياجات المشروع.</p>\n          <p class=\"about-signoff\" dir=\"ltr\"><strong>M.AI is a work in progress, and that's part of the idea.</strong></p>\n          <p class=\"about-signoff\" dir=\"ltr\"><strong>Built with curiosity. Driven by innovation.</strong></p>\n          <p class=\"about-signoff\" dir=\"ltr\"><strong>M.AI — Always evolving.</strong></p>\n        </section>\n      ";
