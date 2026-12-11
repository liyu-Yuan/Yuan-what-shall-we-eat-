
/* ==============================
   SCREEN SCALING
============================== */

const screen = document.getElementById("screen");

function resizeScreen() {

    const scale = Math.min(
        window.innerWidth / 512,
        window.innerHeight / 342
    );

    screen.style.transform = `scale(${scale})`;
}

window.addEventListener("resize", resizeScreen);

resizeScreen();


/* ==============================
   ELEMENTS
============================== */

const chat = document.getElementById("chat");
const reply = document.getElementById("reply");
const suggestions = document.getElementById("suggestions");
const shortcuts = document.getElementById("shortcuts");

const status = document.getElementById("status");
const profileBox = document.getElementById("profile");
const progress = document.getElementById("progress-fill");

const sendButton = document.getElementById("send");
const askButton = document.getElementById("ask");
const backButton = document.getElementById("back");
const skipButton = document.getElementById("skip");
const restartButton = document.getElementById("restart");

const scrollThumb = document.getElementById("scroll-thumb");
const scrollTrack = document.getElementById("scroll-track");


/* ==============================
   CONVERSATION DATA

   These dialogues are fictional
   adaptations, not historical quotes.
============================== */

const questions = [
    { key: "name", label: "Name", question: "What may I call you? / 如何稱呼您？", options: [], note: "Your name is optional and is used to personalize your menu." },

    {
        key: "origin",
        label: "Origin",

        question:
            "Before we decide what to prepare, tell me where you are from.",

        options: [
            "Hangzhou",
            "Changzhou",
            "New York",
            "Providence",
            "Tokyo",
            "Other..."
        ],

        note:
            "A person's hometown may shape their culinary experiences. I would rather learn about your taste than assume it."
    },

    {
        key: "occasion",
        label: "Meal",

        question:
            "What sort of meal are we preparing?",

        options: [
            "Breakfast",
            "Lunch",
            "Afternoon tea",
            "Dinner",
            "Banquet",
            "Other..."
        ],

        note:
            "The form of a meal should suit its occasion. A private gathering need not imitate a formal banquet."
    },

    {
        key: "guests",
        label: "Guests",

        question:
            "And how many people will share this meal?",

        options: [
            "1 person",
            "2 people",
            "3–4 people",
            "5–6 people",
            "7–8 people",
            "More than 8"
        ],

        note:
            "A crowded table is not necessarily a good table. Let us consider quality before quantity."
    },

    {
        key: "season",
        label: "Season",

        question:
            "In which season shall we prepare our meal? Ingredients have their proper times.",

        options: [
            "Spring",
            "Summer",
            "Autumn",
            "Winter",
            "No preference"
        ],

        note:
            "The changing seasons affect the quality of ingredients. This is discussed in Seasonal Considerations, 時節須知."
    },

    {
        key: "taste",
        label: "Taste",

        question:
            "Tell me about the flavors you enjoy.",

        options: [
            "Clear and delicate",
            "Rich and full-bodied",
            "Sweet and fragrant",
            "Sour and refreshing",
            "Spicy",
            "A little of everything"
        ],

        note:
            "Do not mistake delicacy for blandness, or richness for greasiness. See 疑似須知."
    },

    {
        key: "preparation",
        label: "Preparation",

        question:
            "Have we arranged this meal in advance, or has someone arrived unexpectedly?",

        options: [
            "Planned gathering",
            "Unexpected visit",
            "No time restriction"
        ],

        note:
            "Different preparations require different amounts of time. See 遲速須知."
    },

    {
        key: "restrictions",
        label: "Avoid",

        question:
            "Is there anything you would prefer not to include?",

        options: [
            "Nothing",
            "Meat",
            "Seafood",
            "Alcohol",
            "Dairy",
            "Other..."
        ],

        note:
            "A host should not force a guest to eat something they do not wish to eat. See 戒強讓."
    }

];


/* ==============================
   STATE
============================== */

let step = 0;

let profile = {};

let history = [];

let snapshots = [];

let selectedIndex = -1;

let completed = false;


/* ==============================
   CHAT
============================== */

function addMessage(speaker, text, emphasis=false) {

    history.push({
        speaker: speaker,
        text: text, emphasis
    });

    renderChat();
}


function renderChat() {

    chat.innerHTML = "";

    history.forEach(message => {

        const line = document.createElement("div");

        line.className = "message";

        const speaker = document.createElement("span");

        speaker.className = "speaker";

        speaker.textContent = message.speaker + ": ";

        const content = document.createTextNode(
            message.text
        );

        line.appendChild(speaker);
        if (message.speaker === 'Yuan' && message.emphasis) {
            const parts = message.text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
            parts.forEach(t=>{if(t.startsWith('**')){const e=document.createElement('strong');e.textContent=t.slice(2,-2);line.append(e);}else if(t.startsWith('*')){const e=document.createElement('em');e.textContent=t.slice(1,-1);line.append(e);}else line.append(document.createTextNode(t));});
        } else line.appendChild(content);

        chat.appendChild(line);

    });

    chat.scrollTop = chat.scrollHeight;

    updateScrollbar();
}


/* ==============================
   REPLY OPTIONS
============================== */

function renderSuggestions() {

    suggestions.innerHTML = "";
    shortcuts.innerHTML = "";

    selectedIndex = -1;

    if (completed) { renderRecipes(); return; }

    const options = questions[step].options;

    options.forEach((option, index) => {

        const shortcut = document.createElement("div");

        shortcut.className = "shortcut";

        shortcut.textContent = "⌘" + (index + 1);

        shortcuts.appendChild(shortcut);

        const button = document.createElement("button");

        button.className = "suggestion";

        button.textContent = option;

        button.title = option;

        button.addEventListener("click", () => {

            selectSuggestion(index);

        });

        button.addEventListener("dblclick", () => {

            if (option !== "Other...") {
                sendReply();
            }

        });

        suggestions.appendChild(button);

    });

}


function selectSuggestion(index) {

    if (completed) { chooseRecipe(index); return; }

    const option = questions[step].options[index];

    if (!option) return;

    selectedIndex = index;

    document.querySelectorAll(".suggestion")
        .forEach((element, i) => {

            element.classList.toggle(
                "selected",
                i === index
            );

        });

    if (option === "Other...") {

        reply.value = "";

        reply.focus();

    } else {

        reply.value = option;

    }

}


/* ==============================
   YUAN MEI'S RESPONSES
============================== */

function getResponse(key, answer) {

    const value = answer.toLowerCase();

    switch (key) {

        case "origin":

            if (/\bchangzhou\b/i.test(value) || value.includes("常州")) {
                return "Changzhou! I once served there as a magistrate.";
            }

            if (
                /\bhangzhou\b/i.test(value) ||
                value.includes("杭州") ||
                value.includes("錢塘") ||
                value.includes("钱塘")
            ) {

                return "Hangzhou! That is my hometown as well.";

            }

            return "I see. Let us consider both the tastes familiar to you and those you have yet to discover.";


        case "occasion":

            if (value.includes("banquet")) {

                return "A banquet need not follow a rigid formula. Let us compose our own.";

            }

            if (value.includes("tea")) {

                return "Then tea and small delicacies deserve our attention.";

            }

            return "Very well. We shall keep the occasion in mind.";


        case "guests":

            return "Let us attend to the quality of each dish rather than merely filling the table.";


        case "season":

            if (value.includes("winter")) {

                return "Winter calls for particular consideration of ingredients. My book discusses beef, mutton and pepper in this season.";

            }

            if (value.includes("summer")) {

                return "In summer, the book gives particular attention to preserved meats and mustard.";

            }

            return "We should consider the proper season of each ingredient.";


        case "taste":

            if (value.includes("delicate")) {

                return "Excellent. But a delicate flavor must not be confused with a lack of flavor.";

            }

            if (value.includes("rich")) {

                return "Richness is desirable when it does not become greasiness.";

            }

            return "I shall keep your preferences in mind. We need not have identical tastes.";


        case "preparation":

            if (value.includes("unexpected")) {

                return "For unexpected guests, my book suggests such preparations as sliced chicken, shredded pork and tofu with dried shrimp.";

            }

            return "Then we may consider dishes that require more preparation.";


        case "restrictions":

            return "Understood. We shall respect those preferences.";


        default:

            return "Very well.";

    }

}


/* ==============================
   SEND MESSAGE
============================== */

function sendReply() {

    if (completed) { askRecipe(); return; }

    const answer = reply.value.trim();

    if (!answer) return;

    snapshots.push({
        step: step,
        profile: { ...profile },
        history: history.map(item => ({ ...item }))
    });

    const question = questions[step];

    addMessage("You", answer);

    profile[question.key] = answer;

    const response = getResponse(
        question.key,
        answer
    );

    reply.value = "";

    step++;

    if (step < questions.length) {

        addMessage(
            "Yuan",
            response + "\n" + questions[step].question
        );

        renderSuggestions();

    } else {

        completed = true;

        addMessage(
            "Yuan",
            response +
            "\nWe now have a starting point for our menu. Let us consider the dishes themselves."
        );

        renderSuggestions();

    }

    updateProfile();

}


/* ==============================
   STATUS PANEL
============================== */

function updateProfile() {

    const count = Object.keys(profile).length;

    const percent =
        count / questions.length * 100;

    progress.style.width = percent + "%";
    document.querySelector(".progress-row span").textContent=Math.round(percent)+"%";

    status.textContent = completed
        ? "Status: Profile complete"
        : "Status: In consultation";

    profileBox.innerHTML = "";

    questions.forEach(question => {

        if (profile[question.key]) {

            const line = document.createElement("div");

            line.className = "profile-line";

            line.textContent =
                question.label +
                ": " +
                profile[question.key];

            profileBox.appendChild(line);

        }

    });

    if (count === 0) {

        profileBox.textContent =
            "0000 Preferences recorded";

    }

    if (completed) { recipeStatus(); return; }
    resetButtons();
    backButton.disabled = snapshots.length === 0;

    sendButton.disabled = completed;
    skipButton.disabled = completed;
    askButton.disabled = completed;
    reply.disabled = completed;

}


/* ==============================
   ACTION BUTTONS
============================== */

sendButton.addEventListener("click", sendReply);


reply.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        sendReply();

    }

});


reply.addEventListener("input", () => {

    selectedIndex = -1;

    document.querySelectorAll(".suggestion")
        .forEach(element => {

            element.classList.remove("selected");

        });

});


askButton.addEventListener("click", () => {

    if (completed) { addDish(); return; }

    addMessage("You", "Why do you ask?");

    addMessage("Yuan", questions[step].note);

});


skipButton.addEventListener("click", () => {

    if (completed) { readRecipe(); return; }

    if (questions[step].key === "name") {
        snapshots.push({ step, profile: { ...profile }, history: history.map(item => ({ ...item })) });
        delete profile.name;
        reply.value = "";
        step++;
        addMessage("Yuan", questions[step].question);
        renderSuggestions();
        updateProfile();
        return;
    }
    reply.value = "No preference";
    sendReply();

});


backButton.addEventListener("click", () => {

    if (completed) { if(chosen.length){chosen.pop();offset=0;renderRecipes();}else{showProposal();} return; }
    if (!snapshots.length) return;

    const previous = snapshots.pop();

    step = previous.step;

    profile = { ...previous.profile };

    history = previous.history;

    completed = false;

    reply.value = "";

    renderChat();

    renderSuggestions();

    updateProfile();

});


restartButton.addEventListener("click", () => {

    if (completed) { nextRecipe(); return; }
    if (
        window.confirm(
            "Begin a new consultation?"
        )
    ) {

        startConversation();

    }

});


/* ==============================
   SCROLLBAR
============================== */

function updateScrollbar() {

    const total = chat.scrollHeight;

    const visible = chat.clientHeight;

    const trackHeight = scrollTrack.clientHeight;

    if (total <= visible) {

        scrollThumb.style.height = "100%";

        scrollThumb.style.top = "0px";

        return;

    }

    const thumbHeight = Math.max(
        14,
        visible / total * trackHeight
    );

    const maxScroll = total - visible;

    const maxThumb = trackHeight - thumbHeight;

    const position =
        chat.scrollTop / maxScroll * maxThumb;

    scrollThumb.style.height = thumbHeight + "px";

    scrollThumb.style.top = position + "px";

}


chat.addEventListener("scroll", updateScrollbar);


document.getElementById("scroll-up")
    .addEventListener("click", () => {

        chat.scrollTop -= 30;

    });


document.getElementById("scroll-down")
    .addEventListener("click", () => {

        chat.scrollTop += 30;

    });


scrollTrack.addEventListener("pointerdown", event => {

    const rect = scrollTrack.getBoundingClientRect();

    const fraction =
        (event.clientY - rect.top) / rect.height;

    chat.scrollTop =
        fraction *
        (chat.scrollHeight - chat.clientHeight);

});


/* ==============================
   KEYBOARD SHORTCUTS
============================== */

document.addEventListener("keydown", event => {

    if (event.metaKey || event.ctrlKey) {

        const number = Number(event.key);

        if (number >= 1 && number <= 6) {

            event.preventDefault();

            selectSuggestion(number - 1);

        }

    }

});


/* ==============================
   DIALOG WINDOW
============================== */

const modal = document.getElementById("modal");

function showModal(title, content) {
    document.querySelector('.proposal-actions')?.remove();
    const close=document.getElementById('close-modal');close.onclick=null;close.textContent='OK';close.style.display='';

    document.getElementById("modal-title")
        .textContent = title;

    document.getElementById("modal-content")
        .textContent = content;

    modal.classList.remove("hidden");

}


document.getElementById("close-modal")
    .addEventListener("click", () => {

        modal.classList.add("hidden");

    });


/* ==============================
   TOP MENU BAR
============================== */

const dropdown = document.getElementById("dropdown");


const menuItems = {

    yuan: [

        {
            name: "About Yuan Mei",

            action: () => showModal(
                "About Yuan Mei",
                "Yuan Mei 袁枚 (1716–1798)\n\nPoet, writer and culinary critic from Hangzhou.\n\nThis interactive work is inspired by Suiyuan Shidan, published in 1792."
            )
        },

        {
            name: "About this work",

            action: () => showModal(
                "隨園有席",
                "Yuan, what shall we eat?\n\nAn interactive menu-making experience.\n\nThe dialogues are contemporary interpretations, not historical quotations."
            )
        }

    ],

    file: [

        {
            name: "New Consultation",

            action: () => restartButton.click()
        },

        {
            name: "Save Conversation",

            action: downloadConversation
        }

    ],

    edit: [

        {
            name: "Undo Last Reply",

            action: () => backButton.click()
        },

        {
            name: "Clear Reply",

            action: () => {

                reply.value = "";

                reply.focus();

            }
        }

    ],

    search: [

        {
            name: "Find in Conversation",

            action: searchConversation
        }

    ],

    archive: [

        {
            name: "Suiyuan Shidan",

            action: () => showModal(
                "Recipe Archive",
                "須知單\n戒單\n海鮮單\n江鮮單\n特牲單\n雜牲單\n羽族單\n水族有鱗單\n水族無鱗單\n雜素菜單\n小菜單\n點心單\n飯粥單\n茶酒單\n\nFull recipe database under development."
            )
        }

    ],

    menu: [

        {
            name: "Current Meal Profile",

            action: () => {

                const content = questions
                    .filter(q => profile[q.key])
                    .map(q =>
                        q.label + ": " + profile[q.key]
                    )
                    .join("\n");

                showModal(
                    "Meal Profile",
                    content || "No preferences recorded."
                );

            }
        }

    ],

    help: [

        {
            name: "How to Use",

            action: () => showModal(
                "Help",
                "Type a reply or select a suggestion.\n\nSend: Submit your reply.\nAsk Yuan: Learn why he asks.\nBack: Undo your last reply.\nSkip: Continue without a preference.\nRestart: Begin again.\n\n⌘1–⌘6: Select a suggestion."
            )
        }

    ]

};


document.querySelectorAll("[data-menu]")
    .forEach(button => {

        button.addEventListener("click", event => {

            event.stopPropagation();

            const key = button.dataset.menu;

            const wasOpen =
                !dropdown.classList.contains("hidden") &&
                dropdown.dataset.open === key;

            closeDropdown();

            if (wasOpen) return;

            dropdown.dataset.open = key;

            dropdown.style.left =
                button.offsetLeft + "px";

            button.classList.add("active");

            menuItems[key].forEach(item => {

                const element =
                    document.createElement("button");

                element.textContent = item.name;

                element.addEventListener("click", () => {

                    closeDropdown();

                    item.action();

                });

                dropdown.appendChild(element);

            });

            dropdown.classList.remove("hidden");

        });

    });


function closeDropdown() {

    dropdown.classList.add("hidden");

    dropdown.innerHTML = "";

    document.querySelectorAll("[data-menu]")
        .forEach(button => {

            button.classList.remove("active");

        });

}


document.addEventListener("click", closeDropdown);


/* ==============================
   FILE AND SEARCH FUNCTIONS
============================== */

function downloadConversation() {

    const text = history
        .map(item => item.speaker + ": " + item.text)
        .join("\n\n");

    const blob = new Blob(
        [text],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "Suiyuan-Conversation.txt";

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

}


function searchConversation() {

    const query = window.prompt(
        "Find in conversation:"
    );

    if (!query) return;

    const matches = history.filter(item =>

        item.text.toLowerCase()
            .includes(query.toLowerCase())

    );

    showModal(
        "Search Results",
        matches.length
            ? matches.map(item =>
                item.speaker + ": " + item.text
              ).join("\n\n")
            : "No matches found."
    );

}


/* ==============================
   START
============================== */

function startConversation() {

    tableState=null; chosen = []; plan = []; phase = "profile"; candidate = null; offset = 0; resetButtons(); document.querySelector(".progress-row").style.display="";
    step = 0;

    profile = {};

    history = [];

    snapshots = [];

    completed = false;

    reply.value = "";

    addMessage(
        "You",
        "Yuan, what shall we eat?"
    );

    addMessage(
        "Yuan",
        questions[0].question
    );

    renderSuggestions();

    updateProfile();

}


/* Stage 2: source-based consultation */
const extraRecipes = [{"id": "e0161", "chapter": "海鮮單", "title": "淡菜", "kind": "recipe", "original": "淡菜煨肉加湯，頗鮮，取肉去心，酒炒亦可。", "source_id": "yuan-wikisource", "line_start": 161, "line_end": 164, "name_en": "Mussels with pork", "main_ingredients": ["mussels", "pork"], "secondary_ingredients": [], "seasonings": ["wine"], "translation": "Simmer mussels with meat and broth; alternatively remove the central part and stir-fry with wine.", "cautions": "Working summary of historical recipe; not allergy verified."}, {"id": "e0175", "chapter": "海鮮單", "title": "蠣黃", "kind": "recipe", "original": "蠣黃生石子上。殼與石子膠粘不分。剝肉作羹，與蚶、蛤相似。一名鬼眼。樂清、奉化兩縣土產，別地所無。", "source_id": "yuan-wikisource", "line_start": 175, "line_end": 178, "name_en": "Oyster soup", "main_ingredients": ["oysters"], "secondary_ingredients": [], "seasonings": [], "translation": "Remove the oyster flesh from the shell and make a soup, as with clams.", "cautions": "Working summary of historical recipe; not allergy verified."}, {"id": "e0194", "chapter": "江鮮單", "title": "黃魚", "kind": "recipe", "original": "黃魚切小塊，醬酒郁一個時辰，瀝乾。入鍋爆炒兩面黃，加金華豆豉一茶杯，甜酒一碗，秋油一小杯，同滾。候鹵乾色紅，加糖，加瓜薑收起，有沉浸濃郁之妙。又一法，將黃魚拆碎，入雞場作羹，微用甜醬水、芡粉收起之，亦佳。大抵黃魚亦係濃厚之物，不可以清治之也。", "source_id": "yuan-wikisource", "line_start": 194, "line_end": 197, "name_en": "Yellow croaker with fermented beans", "main_ingredients": ["yellow croaker"], "secondary_ingredients": ["fermented black beans", "pickled melon and ginger"], "seasonings": ["soy sauce", "wine", "sugar"], "translation": "Marinate pieces in sauce and wine, fry both sides golden, then simmer with fermented black beans, sweet wine and soy sauce. Reduce and finish with sugar and pickled melon and ginger.", "cautions": "Working summary of historical recipe; not allergy verified."}, {"id": "e0202", "chapter": "江鮮單", "title": "假蟹", "kind": "recipe", "original": "煮黃魚二條，取肉去骨，加生鹽蛋四個，調碎，不拌入魚肉；起油鍋炮，下雞湯滾，將鹽蛋攪勻，加香蕈、蔥、薑汁、酒，吃時酌用醋。", "source_id": "yuan-wikisource", "line_start": 202, "line_end": 205, "name_en": "Mock crab with yellow croaker", "main_ingredients": ["yellow croaker", "salted eggs"], "secondary_ingredients": ["mushrooms", "scallions", "chicken broth"], "seasonings": ["ginger juice", "wine", "vinegar"], "translation": "Remove bones from cooked yellow croaker. Cook crushed salted eggs in oil and chicken broth, add mushrooms, scallions, ginger juice and wine; serve with vinegar to taste.", "cautions": "Working summary of historical recipe; not allergy verified."}, {"id": "e0383", "chapter": "雜牲單", "title": "牛肉", "kind": "recipe", "original": "買牛肉法，先下各鋪定錢，湊取腿筋夾肉處，不精不肥；然後帶回家中，剔去皮膜，用三分酒、二分水清煨極爛；再加秋油收湯。此太牢獨味孤行者也，不可加別物配搭。", "source_id": "yuan-wikisource", "line_start": 383, "line_end": 386, "name_en": "Braised beef", "main_ingredients": ["beef"], "secondary_ingredients": [], "seasonings": ["wine", "soy sauce"], "translation": "Remove the skin and membrane from beef, simmer until tender with three parts wine and two parts water, then reduce with soy sauce. Yuan advises against adding other ingredients.", "cautions": "Working summary of historical recipe; not allergy verified."}, {"id": "e0399", "chapter": "雜牲單", "title": "羊羹", "kind": "recipe", "original": "取熟羊肉斬小塊，如骰子大。雞湯煨，加筍丁、香蕈丁、山藥丁同煨。", "source_id": "yuan-wikisource", "line_start": 399, "line_end": 401, "name_en": "Lamb soup", "main_ingredients": ["lamb", "chicken broth"], "secondary_ingredients": ["bamboo shoots", "mushrooms", "Chinese yam"], "seasonings": [], "translation": "Dice cooked lamb and simmer in chicken broth with diced bamboo shoots, mushrooms and yam.", "cautions": "Working summary of historical recipe; not allergy verified."}, {"id": "e0631", "chapter": "水族有鱗單", "title": "邊魚", "kind": "recipe", "original": "邊魚活者，加酒、秋油蒸之。玉色為度。一作呆白色，則肉老而味變矣。並須蓋好，不可受鍋蓋上之水氣。臨起加香蕈、筍尖。或用酒煎亦佳。用酒不用水，號﹁假鰣魚﹂。", "source_id": "yuan-wikisource", "line_start": 631, "line_end": 634, "name_en": "Steamed bream", "main_ingredients": ["bream"], "secondary_ingredients": ["mushrooms", "bamboo shoot tips"], "seasonings": ["wine", "soy sauce"], "translation": "Steam fresh bream with wine and soy sauce; add mushrooms and bamboo shoot tips near the end.", "cautions": "Working summary of historical recipe; not allergy verified."}];
let plan=[], phase="profile";
let db = null, chosen = [], candidate = null, offset = 0, visibleRecipes = [];
const toolName = document.getElementById('tool-name');
const heading = document.querySelector('.status-heading');
const label = document.querySelector('.reply-row label');
function resetButtons(){
  toolName.textContent='Consultation'; heading.textContent='Meal Profile'; label.textContent='Reply:';
  [sendButton,askButton,backButton,skipButton,restartButton].forEach((b,i)=>b.textContent=['Send','Ask Yuan','Back','Skip','Restart'][i]);
  restartButton.disabled=false;
}
async function loadDB(){
  try {const [archive,principles,recipes,sources]=await Promise.all(['archive','principles','recipes','sources'].map(async n=>{const r=await fetch('data/'+n+'.json',{cache:'no-store'});if(!r.ok)throw Error(n+' '+r.status);return r.json();}));
    if(!Array.isArray(recipes)||!Array.isArray(archive.entries))throw Error('Invalid database');
    const indexed=new Map(recipes.map(r=>[r.id,r]));
    const complete=archive.entries.filter(e=>e.kind==='recipe').map(e=>({...e,name_en:'Untranslated entry '+e.id,translation:'English translation pending; see original text.',main_ingredients:[],secondary_ingredients:[],seasonings:[],review_status:'automatic index; English label provisional',...indexed.get(e.id)}));
    db={archive,principles,recipes:complete,sources}; console.info('Full recipe archive loaded:',complete.length); if(completed)renderRecipes();
  }catch(e){console.error(e);if(completed)renderRecipes();}
}
function ingredients(r){return [...r.main_ingredients,...r.secondary_ingredients,...r.seasonings].join(', ');}
function allowed(r){const avoid=(profile.restrictions||'').toLowerCase();const text=ingredients(r).toLowerCase(); if(/breakfast|afternoon tea/i.test(profile.occasion||'')&&r.chapter==='茶酒單'&&(!/茶/.test(r.title)||/酒/.test(r.title)))return false; 
  // historical ingredients insufficiently specified for practical suggestions
 if(/meat|vegetarian|素食/.test(avoid)&&/chicken|pork|beef|duck|lard|fish|shrimp|lamb|mussels|oysters|croaker|bream/.test(text))return false;
 if(/seafood|fish|海鮮|海鲜/.test(avoid)&&(/海鮮單|江鮮單|水族有鱗單|水族無鱗單/.test(r.chapter)||/fish|shrimp|crab|shellfish/.test(text)))return false;
 if(/alcohol|wine|酒/.test(avoid)&&/wine|alcohol/.test(text))return false;
 if(/dairy|milk/.test(avoid)&&/milk|cream|butter/.test(text))return false;
 if(/egg|vegan/.test(avoid)&&/egg/.test(text))return false;
 if(/vegan/.test(avoid)&&/chicken|pork|beef|duck|lard|fish|shrimp|milk|lamb|mussels|oysters|croaker|bream/.test(text))return false;
 return true;
}
function score(r){let n=0;const t=ingredients(r).toLowerCase(), taste=(profile.taste||'').toLowerCase(), meal=(profile.occasion||'').toLowerCase();
 if(/hangzhou|杭州/.test((profile.origin||'').toLowerCase())&&/hangzhou/i.test(r.translation))n+=4;
 if(/sour/.test(taste)&&/vinegar|pickled/.test(t))n+=5;
 if(/sweet/.test(taste)&&/sugar/.test(t))n+=4;
 if(/delicate/.test(taste)&&/spinach|tofu|tea/.test(t))n+=3;
 if(/rich/.test(taste)&&/pork|chicken|chestnut/.test(t))n+=3;
 if(/spicy/.test(taste)&&/mustard/.test(t))n+=2;
 if(/autumn/i.test(profile.season||'')&&r.id==='e1258')n+=4;
 if(/unexpected/i.test(profile.preparation||'')&&['e0540','e1131'].includes(r.id))n+=3;
 if(/tea|breakfast/.test(meal)&&/點心單|茶酒單/.test(r.chapter))n+=6;
 if(/lunch|dinner|banquet/.test(meal)&&/羽族單|特牲單|雜素菜單|小菜單/.test(r.chapter))n+=3;
 if(chosen.some(x=>x.chapter===r.chapter))n-=2;
 return n;
}
const chapterNames={'羽族單':'Poultry','江鮮單':'River Delicacies','海鮮單':'Seafood','雜牲單':'Other meats','特牲單':'Pork','雜素菜單':'Vegetable dishes','小菜單':'Small dishes','點心單':'Snacks','茶酒單':'Tea & wine','水族有鱗單':'Scaled fish','水族無鱗單':'Scaleless aquatic foods','須知單':'Principles','戒單':'Prohibitions','飯粥單':'Rice & congee'};
function makePlan(){const n=guestCount(),m=(profile.occasion||'').toLowerCase();let wanted, fallback;if(/breakfast/.test(m)){wanted=n>=7?['飯粥單','飯粥單','點心單','點心單','點心單','小菜單','小菜單','雜素菜單','茶酒單']:n>=3?['飯粥單','點心單','點心單','小菜單','茶酒單']:['飯粥單','點心單','茶酒單'];fallback=['飯粥單','點心單','小菜單','雜素菜單'];}else if(/tea/.test(m)){wanted=Array(n>=7?5:n>=3?3:2).fill('點心單').concat('茶酒單');fallback=['點心單','小菜單'];}else if(/lunch/.test(m)){wanted=n>=5?['飯粥單','羽族單','水族有鱗單','特牲單','雜素菜單','雜素菜單','小菜單']:['飯粥單','羽族單','雜素菜單','小菜單'];fallback=['飯粥單','雜素菜單','小菜單','特牲單'];}else{wanted=n>=5?['羽族單','江鮮單','海鮮單','雜牲單','雜素菜單','雜素菜單','點心單','點心單']:n>=3?['羽族單','江鮮單','雜素菜單','雜素菜單','點心單']:['羽族單','雜素菜單','點心單'];fallback=['特牲單','雜牲單','雜素菜單','小菜單','點心單','飯粥單'];}const result=[];for(const c of wanted){const available=k=>db.recipes.filter(r=>r.chapter===k&&allowed(r)).length>result.filter(x=>x===k).length;const k=[c,...fallback].find(available);if(k)result.push(k);}return result;}
function chapterLabel(c){return c+' / '+(chapterNames[c]||c);}
function showProposal(edit=false, announce=true){
 if(!db){status.textContent='Loading archive...';return;}phase='proposal';if(!plan.length)plan=makePlan();
 const counts={};plan.forEach(c=>counts[c]=(counts[c]||0)+1);
 if(announce){const savory=plan.filter(c=>/羽族|江鮮|海鮮|雜牲|特牲|水族/.test(c)).length;const veg=plan.filter(c=>/雜素|小菜/.test(c)).length;addMessage('Yuan',`For ${profile.guests}, ${profile.occasion}, in ${profile.season}, with your preference for ${profile.taste}, I propose ${plan.length} dishes: ${savory} meat or fish, ${veg} vegetable or small dishes, and ${plan.length-savory-veg} snacks or drinks. Avoid: ${profile.restrictions}. This is our flexible arrangement, not a fixed historical rule.`);}
 showModal('Meal Proposal / 宴席規劃','');const box=document.getElementById('modal-content');const grid=document.createElement('div');grid.className='proposal-grid'+(edit?' all-chapters':'');const inputs=[];
 const categories=edit?Object.keys(chapterNames).filter(c=>c!=='須知單'&&c!=='戒單'):Object.keys(counts);
 categories.forEach(c=>{const item=document.createElement('div');item.innerHTML='<span class="folder-icon"></span>';const t=document.createElement('div');t.textContent=chapterLabel(c)+(edit?'':' × '+counts[c]);item.append(t);if(edit){const input=document.createElement('input');input.type='number';input.min=0;input.max=db.recipes.filter(r=>r.chapter===c&&allowed(r)).length;input.value=counts[c]||0;input.setAttribute('aria-label',chapterLabel(c));inputs.push([c,input]);item.append(input);}grid.append(item);});box.append(grid);
 const note=document.createElement('div');note.textContent=edit?'Adjust quantities, then apply your changes.':'Confirm the structure, then select each dish in turn.';box.append(note);
 const ok=document.getElementById('close-modal');ok.style.display='none';const actions=document.createElement('div');actions.className='proposal-actions';ok.before(actions);
 function button(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;actions.append(b);}
 button('Back',()=>{if(edit){showProposal(false,false);return;}modal.classList.add('hidden');actions.remove();ok.style.display='';phase='profile';plan=[];chosen=[];candidate=null;completed=false;resetButtons();document.querySelector('.progress-row').style.display='';profileBox.style.whiteSpace='';const answer=profile[questions[questions.length-1].key];backButton.click();reply.value=answer||'';});
 if(edit){button('Apply',()=>{const next=[];for(const [c,i] of inputs){if(!i.checkValidity()){note.textContent=chapterLabel(c)+': choose 0–'+i.max+' available dishes.';return;}for(let n=0;n<Number(i.value);n++)next.push(c);}if(!next.length){note.textContent='Choose at least one dish.';return;}plan=next;chosen=[];candidate=null;showProposal(false,true);});}
 else{button('Modify',()=>showProposal(true,false));button('Confirm',()=>{modal.classList.add('hidden');actions.remove();ok.style.display='';phase='select';offset=0;renderRecipes();});}recipeStatus();}
function pool(){return db?db.recipes.filter(r=>r.chapter===plan[chosen.length]&&!chosen.some(x=>x.id===r.id)).sort((a,b)=>Number(allowed(b))-Number(allowed(a))+0 || score(b)-score(a)):[];}
function recipeStatus(){toolName.textContent=phase==='proposal'?'Meal Proposal':`Dish ${Math.min(chosen.length+1,plan.length)} / ${plan.length} — ${plan[chosen.length]?chapterLabel(plan[chosen.length]):'Complete'}`;heading.textContent='Meal Structure';label.textContent='Ask:';document.querySelector('.progress-row').style.display='none';[sendButton,askButton,skipButton,restartButton,backButton].forEach((b,i)=>{b.textContent=['Ask Yuan','Add Dish','Read Text','Replace','Back'][i];b.disabled=false;});reply.disabled=false;askButton.disabled=!candidate;skipButton.disabled=!candidate;restartButton.disabled=!candidate;status.textContent=chosen.length+' / '+plan.length+' dishes confirmed · '+pool().length+' available';profileBox.replaceChildren();plan.forEach((c,i)=>{const row=document.createElement('div');row.className='meal-row';const cat=document.createElement('em');cat.textContent=(i+1)+'. '+chapterLabel(c);const dish=document.createElement(chosen[i]?'strong':'span');dish.textContent=chosen[i]?chosen[i].title+' / '+chosen[i].name_en:(i===chosen.length?'Selecting...':'Pending');row.append(cat,dish);profileBox.append(row);});profileBox.scrollTop=profileBox.children[Math.min(chosen.length,plan.length-1)]?.offsetTop-profileBox.offsetTop||0;}
function renderRecipes(){if(phase==='profile'||phase==='proposal'){showProposal();return;}suggestions.innerHTML='';shortcuts.innerHTML='';const all=pool();offset=all.length?offset%all.length:0;visibleRecipes=all.slice(offset).concat(all.slice(0,offset));candidate=visibleRecipes[0]||null;visibleRecipes.forEach((r,i)=>{const k=document.createElement('div');k.className='shortcut';k.textContent='⌘'+(i+1);if(i<5)shortcuts.append(k);const b=document.createElement('button');b.className='suggestion';b.textContent=r.title+" / "+r.name_en+(allowed(r)?"":" [Avoid / 忌口]");b.title=r.title+" / "+r.name_en;b.onclick=()=>chooseRecipe(i);suggestions.append(b);});if(candidate){suggestions.firstChild.classList.add('selected');recommend(candidate);}else if(chosen.length===plan.length){addMessage('Yuan','Our planned dishes are now selected. Please review the draft menu before we choose a dining environment and table (器具須知 / 上菜須知).');showDraft();}else addMessage('Yuan','No matching dish in this chapter. Return to the proposal.');recipeStatus();}
function recommend(r){const prev=chosen.at(-1);addMessage('Yuan',`${prev?`We have chosen **${prev.name_en} (${prev.title})**. To give the next dish its own character (變換須知 / Distinct flavors), let us turn to *${chapterLabel(r.chapter)}*.`:`For our first dish, let us begin with *${chapterLabel(r.chapter)}*.`} I suggest **${r.name_en} (${r.title})**. ${r.translation}\nSource: *${chapterLabel(r.chapter)}* · **${r.title} / ${r.name_en}**. Shall we add it?`,true);}
function chooseRecipe(i){if(!visibleRecipes[i])return;candidate=visibleRecipes[i];Array.from(suggestions.children).forEach((b,j)=>b.classList.toggle('selected',i===j));recommend(candidate);recipeStatus();}
function nextRecipe(){offset++;renderRecipes();}
function addDish(){if(!candidate||phase!=='select')return;if(!allowed(candidate)){addMessage('Yuan','This dish conflicts with your stated preferences. Please choose another dish or revise your restrictions.');return;}chosen.push(candidate);addMessage('You','Add '+candidate.name_en+' ('+candidate.title+').' );offset=0;renderRecipes();}
function readRecipe(){if(!candidate)return;const r=candidate;showModal(r.title+' / '+r.name_en,`ORIGINAL TEXT\n${r.original}\n\nENGLISH WORKING TRANSLATION\n${r.translation}\n\nINGREDIENTS\n${ingredients(r)}\n\nNOTES\n${r.cautions||'No additional note recorded.'}\n\nSOURCE: ${chapterLabel(r.chapter)}, lines ${r.line_start}–${r.line_end}. Historical text, not allergy-verified.`);}
function askRecipe(){const q=reply.value.trim();if(!q)return;reply.value='';addMessage('You',q);if(!db){addMessage('Yuan','The database is not available.');return;}const lower=q.toLowerCase();
 if(/finish|menu|完成/.test(lower)){if(chosen.length===plan.length)showDraft();else addMessage('Yuan','Please complete the planned dishes first.');return;}
 const match=pool().find(r=>[r.name_en,r.title,...r.main_ingredients].some(v=>lower.includes(v.toLowerCase())));if(match){candidate=match;recommend(match);recipeStatus();return;}
 const rules=[[/pair|accompan|配搭/,'配搭須知'],[/heat|cook|火候/,'火候須知'],[/season|時節/,'時節須知'],[/plate|bowl|vessel|器具/,'器具須知'],[/order|serve|上菜/,'上菜須知'],[/many|number|quantity|多少/,'戒目食']];const hit=rules.find(([re])=>re.test(lower));const p=hit&&db.principles.find(x=>x.title===hit[1]);
 if(p){addMessage('Yuan',`${p.english_summary}\nSource: ${p.title} (English summary).`);return;}
 if(candidate&&/ingredient|seasoning|what.*with|材料|調味/.test(lower)){addMessage('Yuan',ingredients(candidate)+'. Source: '+candidate.title);return;}
 addMessage('Yuan','I cannot answer that question reliably from this indexed material. Try a dish name, ingredients, pairing, season, heat, serving order or vessels.');
}
function menuText(){const ordered=tableState&&tableState.key===tableKey()?tableState.order.map(i=>chosen[i]):[...chosen];return `隨園有席\nYUAN, WHAT SHALL WE EAT?\n${profile.occasion||'Meal'} · ${profile.guests||'Guests'} · ${profile.season||''}\n\n`+ordered.map((r,i)=>`${i+1}. ${r.title}\n${r.name_en}\n${chapterLabel(r.chapter)}`).join('\n\n')+'\n\nServing order: personal arrangement (project interpretation).\nBased on Suiyuan Shidan (1792). Imagined menu; not allergy-verified.';}
function actionBar(items){const ok=document.getElementById('close-modal');ok.style.display='none';const bar=document.createElement('div');bar.className='proposal-actions';ok.before(bar);for(const [name,fn] of items){const b=document.createElement('button');b.textContent=name;b.className='mac-button';b.onclick=fn;bar.append(b);}}
function showDraft(){showModal('Draft Menu / 食單初稿','');const root=document.getElementById('modal-content');const intro=document.createElement('p');intro.textContent=`${profile.occasion} · ${profile.guests} · ${profile.season} — Review each dish before setting the table.`;root.append(intro);chosen.forEach((r,i)=>{const row=document.createElement('div');row.className='draft-row';const title=document.createElement('strong');title.textContent=`${i+1}. ${r.title} / ${r.name_en}`;const cat=document.createElement('em');cat.textContent=chapterLabel(r.chapter);const select=document.createElement('select');const options=[r,...db.recipes.filter(x=>x.chapter===r.chapter&&!chosen.some(y=>y.id===x.id))];options.forEach(x=>{const o=document.createElement('option');o.value=x.id;o.textContent=x.title+' / '+x.name_en;select.append(o);});select.onchange=()=>{const replacement=options.find(x=>x.id===select.value);if(!allowed(replacement)){select.value=r.id;const warning=document.createElement('p');warning.textContent='This dish conflicts with your stated preferences. / 此菜與忌口衝突。';row.append(warning);return;}chosen[i]=replacement;tableState=null;showDraft();};row.append(title,cat,select);root.append(row);});actionBar([['Back / 返回',()=>{chosen.pop();phase='select';modal.classList.add('hidden');renderRecipes();}],['Confirm Menu / 確認',()=>{openTable();}]]);}
function showMenu(){if(!chosen.length){showModal('Your Menu','No dishes selected yet.');return;}if(!tableState?.finished||tableState.key!==tableKey()){if(chosen.length===plan.length)showDraft();else showModal('Your Menu','Complete your planned dishes first.');return;}showModal('Final Menu / 最終食單','');const root=document.getElementById('modal-content'),st=tableState;const paper=document.createElement('article');paper.id='print-menu';const add=(tag,t,parent=paper)=>{const e=document.createElement(tag);e.textContent=t;parent.append(e);return e;};add('h1','隨園有席');add('h2','YUAN, WHAT SHALL WE EAT?');personalLines().forEach(line=>add('p',line));add('p',`${profile.occasion} · ${profile.guests} · ${profile.season}`);add('p',environments[st.env].join(' / ')+' · '+tableTypes[st.table].slice(0,2).join(' / '));const diagram=add('div','');diagram.className='print-diagram';diagram.innerHTML=st.diagram||'';add('h3','Serving Order / 上菜次序');st.order.forEach((id,i)=>{const r=chosen[id],row=add('section','');add('strong',`${i+1}. ${r.title}`,row);add('strong',r.name_en,row);add('small',chapterLabel(r.chapter)+' · '+vesselForms[st.forms[id]].join(' / ')+' · Size '+st.sizes[id],row);});add('footer','Composed with Yuan Mei · Suiyuan Shidan (1792).');root.append(paper);actionBar([['Back / 返回',()=>{st.mode='vessels';renderTable();}],['Print / 打印',()=>printFinalMenu()],['Export Menu / 導出菜單',exportThermalPNG],['Finish / 完成',showFarewell]]);}
function saveMenu(){showMenu();}
function searchArchive(){if(!db){showModal('Archive','Database unavailable.');return;}const q=window.prompt('Search original Chinese text or English recipe name:');if(!q)return;const term=q.toLowerCase();const results=db.archive.entries.filter(e=>`${e.title} ${e.original}`.toLowerCase().includes(term));const en=db.recipes.filter(e=>e.name_en.toLowerCase().includes(term));showModal('Archive Search',[...new Map([...en,...results].map(e=>[e.id,e])).values()].map(e=>`${chapterLabel(e.chapter)} · ${e.title}${e.name_en?" / "+e.name_en:" / English title unavailable"}\n${e.original||''}\n${e.translation||''}`).join('\n\n')||'No matches.');}
menuItems.help.push({name:"About / 關於",action:()=>showModal("About / 關於","An interactive interpretation of Yuan Mei’s Suiyuan Shidan (1792). Dialogue is newly composed, not historical quotation. English working translations and ingredient indexes are provisional; allergens are not verified. / 本作為《隨園食單》的當代詮釋，對話並非袁枚原話。")});
menuItems.archive=[{name:'Search Suiyuan Shidan',action:searchArchive},{name:'Source information',action:()=>showModal('Sources',db?db.sources.map(s=>`${s.title} · ${s.original_publication_year}\n${s.url}\n${s.edition_note}\n${s.translation_note}`).join('\n'):'Database unavailable.')}];
menuItems.menu.push({name:'View Menu',action:showMenu},{name:'Remove Last Dish',action:()=>{if(chosen.length){chosen.pop();if(completed)renderRecipes();}showMenu();}},{name:'Save Menu',action:saveMenu});
menuItems.file[0].action=()=>{if(window.confirm('Begin a new consultation?'))startConversation();};

const vesselForms=[['圓盤','Round plate'],['長圓盤','Oval plate'],['方盤','Square plate'],['菊瓣盤','Fluted plate'],['海棠式碟','Lobed dish'],['敞口碗','Open bowl'],['深碗','Deep bowl'],['蓋碗','Gaiwan / Lidded bowl'],['茶壺與茶杯','Teapot & cup'],['酒壺與酒杯','Wine pot & cup']];
let tableState=null;
function tableKey(){return chosen.map(r=>r.id).join('|');}
function traits(r){const t=r.title+' '+r.name_en+' '+r.translation;const soup=/soup|congee|羹|粥/i.test(r.title+' '+r.name_en)||r.title==='淡菜';const tea=r.chapter==='茶酒單';const snack=r.chapter==='點心單';const strong=/soy sauce|fermented|salted|mustard|濃/i.test(t);const fish=/steamed bream|whole fish|邊魚/i.test(t);return {soup,tea,snack,strong,form:tea?(/酒|wine|liquor|陳三白/i.test(r.title+' '+r.name_en)?9:8):soup?6:fish?1:snack?4:0};}
function suggestedOrder(){const rank=t=>t.tea?3:t.snack?2:t.soup?1:0;return chosen.map((r,i)=>({i,t:traits(r)})).sort((a,b)=>rank(a.t)-rank(b.t)||Number(b.t.strong)-Number(a.t.strong)).map(x=>x.i);}
function vesselSVG(form){const circle='<circle r="22"/><circle r="17" stroke-width="1"/>';if(form===1)return '<ellipse rx="29" ry="18"/><ellipse rx="23" ry="13" stroke-width="1"/>';if(form===2)return '<rect x="-20" y="-20" width="40" height="40"/><rect x="-15" y="-15" width="30" height="30" stroke-width="1"/>';if(form===3||form===4){let d='';for(let j=0;j<120;j++){const a=j*Math.PI/60,r=21+3*Math.cos(a*(form===3?12:4));d+=(j?'L':'M')+(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2)+' ';}return '<path d="'+d+'Z"/><circle r="15" stroke-width="1"/>';}if(form===8)return '<g transform="translate(-10 0) scale(.72)"><path d="M-17 -12H16V18H-17Z M-10 -12V-18H9V-12 M-17 -4L-30 -15V1L-17 8 M16 -8H27V11H16"/></g><g transform="translate(23 5) scale(.45)"><path d="M-22 -12H22L13 14H-13Z M-10 14V19H10V14"/></g>';if(form===9)return '<g transform="translate(-10 0) scale(.72)"><path d="M-7 -24H7V-9L17 2V22H-17V2L-7 -9Z M-7 -18H7 M17 0H28V15H17 M-7 -9L-22 -16L-17 2"/></g><g transform="translate(23 4) scale(.55)"><path d="M-13 -16H13L9 5H-9Z M0 5V19 M-10 19H10"/></g>';if(form>=5)return circle+'<circle r="'+(form===6?10:12)+'" stroke-width="'+(form===6?3:1)+'"/>'+(form===7?'<circle r="4" fill="black"/>':'');return circle;}
const environments=[['廳堂','Hall'],['園中','Garden'],['亭中','Pavilion']];
const tableTypes=[['圓桌','Round table',8],['八仙桌','Eight Immortals table',8],['半桌','Rectangular half table',4],['月牙桌','Half-moon table',3],['四仙桌','Small square table',4],['炕桌','Low table',3]];
function guestCount(){const nums=String(profile.guests||'').match(/\d+/g);return nums?Math.max(...nums.map(Number)):4;}
function recommendedEnv(){return 1;}
function recommendedTable(st){return guestCount()<=3?(/tea|茶/i.test(profile.occasion)&&st.env===0?5:4):guestCount()<=4?2:st.env===0?1:0;}
function tableOutline(i){return i===0?'<circle cx="120" cy="90" r="84"/>':i===3?'<path d="M15 145 A105 105 0 0 1 225 145 Z"/>':i===1||i===4?'<rect x="38" y="8" width="164" height="164"/>':'<rect x="8" y="24" width="224" height="132"/>';}
function openTable(){if(!chosen.length||chosen.length!==plan.length){showModal('Table Setting / 宴席配置','Complete your planned dishes first. / 請先完成選菜。');return;}if(!tableState||tableState.key!==tableKey()){tableState={key:tableKey(),selected:0,mode:'environment',env:recommendedEnv(),forms:chosen.map(r=>traits(r).form),sizes:chosen.map(r=>traits(r).snack||traits(r).tea?2:3),order:suggestedOrder(),served:0,removed:{}};tableState.table=recommendedTable(tableState);}renderTable();}
function renderTable(){const st=tableState,n=chosen.length,steps=['environment','table','order','vessels'],titles=['Dining Environment / 用餐環境','Table Selection / 選桌','Serving Order / 上菜次序','Vessel Selection / 器皿配置'];const step=steps.indexOf(st.mode);showModal(titles[step],'');const root=document.createElement('div');root.className='table-editor';document.getElementById('modal-content').append(root);const el=(tag,text,parent=root)=>{const x=document.createElement(tag);x.textContent=text;parent.append(x);return x;};const btn=(text,fn,parent=root)=>{const b=el('button',text,parent);b.className='mac-button';b.onclick=fn;return b;};const go=i=>{st.mode=steps[i];renderTable();};el('strong',`${step+1} / 4 · ${titles[step]}`);const layout=el('div','');layout.className=step<2?'setup-layout':'table-layout';const controls=el('div','',layout);controls.className='table-controls';const note=el('div','');note.className='table-note';
if(step===0){el('div',`Season / 時節: ${profile.season} · Guests / 人數: ${profile.guests}`,controls);const grid=el('div','',controls);grid.className='setup-grid';environments.forEach((e,i)=>{const b=btn(e.join(' / ')+(i===recommendedEnv()?' · Suggested / 建議':''),()=>{st.env=i;st.table=recommendedTable(st);renderTable();},grid);if(st.env===i)b.classList.add('table-active');});note.textContent='Choose the setting you prefer. / 請選擇喜歡的用餐環境。';}
else if(step===1){const grid=el('div','',controls);grid.className='setup-grid';tableTypes.forEach((t,i)=>{const b=btn('',()=>{st.table=i;renderTable();},grid);b.innerHTML=`<svg viewBox="0 0 240 180" fill="white" stroke="black" stroke-width="4">${tableOutline(i)}</svg>`;el('span',t[0]+' / '+t[1]+(i===recommendedTable(st)?' · Suggested / 建議':''),b);if(st.table===i)b.classList.add('table-active');});note.textContent=guestCount()>tableTypes[st.table][2]?'Consider combining tables or using a larger table. / 人數較多，建議拼桌或選大桌。':'Table shapes draw on traditional furniture; capacity is a design estimate. / 桌型參考傳統家具，人數為設計估計。';}
else{const drawing=el('div','',layout);drawing.className='table-drawing';layout.prepend(drawing);const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 240 180');svg.innerHTML=`<g fill="white" stroke="black" stroke-width="1.5">${tableOutline(st.table)}</g>`;drawing.append(svg);const compact=st.table===3||st.table===4||st.table===5;const cols=Math.ceil(Math.sqrt(n*1.4)),rows=Math.ceil(n/cols);chosen.forEach((r,i)=>{const pos=st.order.indexOf(i);if(step===4&&(pos>=st.served||(st.removed[i]!==undefined&&st.removed[i]<=st.served)))return;const a=2*Math.PI*pos/n;let x,y;if(st.table===0){x=120+55*Math.sin(a);y=90-55*Math.cos(a);}else if(st.table===3){x=120+(pos%cols-(cols-1)/2)*Math.min(40,120/cols);y=78+Math.floor(pos/cols)*Math.min(28,55/rows);}else{x=120+(pos%cols-(cols-1)/2)*Math.min(48,(st.table===1||st.table===4?120:180)/cols);y=90+(Math.floor(pos/cols)-(rows-1)/2)*Math.min(45,100/rows);}const scale=(.30+st.sizes[i]*.085)*Math.min(1,8/n)*(compact?.85:1);const g=document.createElementNS(ns,'g');g.setAttribute('transform',`translate(${x} ${y}) scale(${scale})`);g.setAttribute('fill','white');g.setAttribute('stroke','black');g.setAttribute('stroke-width',step===3&&i===st.selected?3:1.5);g.innerHTML=vesselSVG(st.forms[i]);const t=document.createElementNS(ns,'text');t.setAttribute('text-anchor','middle');t.setAttribute('y','3');t.setAttribute('font-size','12');t.setAttribute('stroke','none');t.setAttribute('fill','black');t.textContent=pos+1;g.append(t);if(step===3){g.style.cursor='pointer';g.onclick=()=>{st.selected=i;renderTable();};}svg.append(g);});el('div',tableTypes[st.table].slice(0,2).join(' / '),drawing);st.diagram=svg.outerHTML;
if(step===2){el('strong','Serving sequence / 上菜次序',controls);const list=el('div','',controls);list.className='order-list';st.order.forEach((id,i)=>{const row=el('div','',list);row.className='order-row';el('span',`${i+1}. ${chosen[id].title} / ${chosen[id].name_en}`,row);for(const [delta,txt] of [[-1,'↑'],[1,'↓']]){const b=btn(txt,()=>{[st.order[i],st.order[i+delta]]=[st.order[i+delta],st.order[i]];st.served=0;st.removed={};renderTable();},row);b.disabled=i+delta<0||i+delta>=n;}});btn('Suggested order / 建議次序',()=>{st.order=suggestedOrder();st.served=0;st.removed={};renderTable();},controls);note.textContent='上菜須知 · 鹹者宜先，淡者宜後；濃者宜先，薄者宜後；無湯者宜先，有湯者宜後。 / Stronger and dry dishes before lighter and broth dishes within the savory course. Snacks and tea follow by default for this design; adjust freely.';}
if(step===3){el('strong','Select Dish / 選菜',controls);const select=el('select','',controls);st.order.forEach(i=>{const o=el('option',chosen[i].title+' / '+chosen[i].name_en,select);o.value=i;});select.value=st.selected;select.onchange=()=>{st.selected=Number(select.value);renderTable();};el('div','Suggested / 建議: '+vesselForms[traits(chosen[st.selected]).form].join(' / '),controls);const grid=el('div','',controls);grid.className='vessel-grid';vesselForms.forEach((f,i)=>{const b=btn('',()=>{st.forms[st.selected]=i;renderTable();},grid);b.innerHTML='<svg viewBox="-38 -34 76 68" fill="white" stroke="black" stroke-width="2">'+vesselSVG(i)+'</svg>';el('span',f.join(' / '),b);if(st.forms[st.selected]===i)b.classList.add('table-active');});el('label','Size / 大小 (relative / 相對)',controls);const sizes=el('div','',controls);sizes.className='size-buttons';for(let i=1;i<=5;i++){const b=btn(String(i),()=>{st.sizes[st.selected]=i;renderTable();},sizes);if(st.sizes[st.selected]===i)b.classList.add('table-active');}note.textContent='器具須知 · 宜碗者碗，宜盤者盤，宜大者大，宜小者小。 / Vary vessels by dish; sizes 1–5 are relative design units.';}
if(step===4){el('strong',`Served / 已上菜: ${st.served} / ${n}`,controls);const row=el('div','',controls);row.className='table-tabs';btn('Previous / 上一步',()=>{st.served=Math.max(0,st.served-1);renderTable();},row).disabled=st.served===0;btn('Serve next / 上菜',()=>{st.served=Math.min(n,st.served+1);renderTable();},row).disabled=st.served===n;const list=el('div','',controls);list.className='order-list';st.order.slice(0,st.served).forEach(i=>{const r=el('div','',list);r.className='order-row';el('span',chosen[i].title+' / '+chosen[i].name_en,r);const cleared=st.removed[i]!==undefined&&st.removed[i]<=st.served;btn(cleared?'Restore / 恢復':'Clear / 撤菜',()=>{if(cleared)delete st.removed[i];else st.removed[i]=st.served;renderTable();},r);});btn('Reset / 重置',()=>{st.served=0;st.removed={};renderTable();},controls);note.textContent='Keep or clear dishes as the meal progresses. / 隨宴席進程保留或撤換菜品。 This is an interpretive simulation, not a fixed historical ritual.';}}
const actions=el('div','');actions.className='table-tabs';btn('Back / 返回',()=>{if(step===0)showDraft();else go(step-1);},actions);if(step===2||step===3)btn('Read Text / 原文',()=>{const p=db?.principles.find(x=>x.title===(step===3?'器具須知':'上菜須知'));showModal('Source / 原文',p?`${p.original}\n\n${p.english_summary||''}`:note.textContent);document.getElementById('close-modal').onclick=renderTable;},actions);btn(step===3?'Finish / 完成':'Next / 下一步',()=>{if(step===3){tableState.finished=true;showMenu();}else go(step+1);},actions);document.getElementById('close-modal').style.display='none';}
menuItems.menu.push({name:'Table Setting / 器皿與上菜',action:()=>chosen.length===plan.length&&chosen.length?showDraft():openTable()});
startConversation();loadDB();

function personalLines(){const name=profile.name&&!/^(Skip|No preference)/i.test(profile.name)?profile.name:'';const origin=profile.origin&&!/^(No preference|Skip)/i.test(profile.origin)?profile.origin:'';return [name?`For ${name}`:'',origin?`From ${origin}`:'',new Intl.DateTimeFormat(undefined,{year:'numeric',month:'long',day:'numeric'}).format(new Date())].filter(Boolean);}
async function thermalCanvas(){
 const width=384, margin=25, commands=[]; let y=28;
 const measure=document.createElement('canvas').getContext('2d');
 function lines(text,font,lineHeight){measure.font=font;let line='';const emit=()=>{if(line.trim()){commands.push({type:'text',text:line.trim(),y,font});y+=lineHeight;}line='';};for(const token of String(text).split(/(\s+|\n)/)){if(token==='\n'){emit();continue;}if(!token)continue;if(measure.measureText(line+token).width<=width-margin*2){line+=token;continue;}emit();if(measure.measureText(token).width<=width-margin*2){line=token.trimStart();continue;}for(const c of Array.from(token)){if(measure.measureText(line+c).width>width-margin*2)emit();line+=c;}}emit();}
 function rule(){y+=8;commands.push({type:'rule',y});y+=18;}
 lines('隨園有席','bold 36px serif',48);lines('YUAN, WHAT SHALL WE EAT?','bold 20px sans-serif',30);y+=8;personalLines().forEach(line=>lines(line,'bold 21px sans-serif',29));lines([profile.occasion,profile.guests,profile.season].filter(Boolean).join(' · '),'bold 20px sans-serif',28);rule();
 lines(environments[tableState.env].join(' / '),'bold 20px sans-serif',28);lines(tableTypes[tableState.table].slice(0,2).join(' / '),'bold 20px sans-serif',28);
 commands.push({type:'diagram',y});y+=240;rule();lines('上菜次序','bold 28px serif',38);lines('SERVING ORDER','bold 22px sans-serif',32);
 tableState.order.forEach((id,i)=>{const r=chosen[id];y+=12;lines(`${i+1}. ${r.title}`,'bold 29px serif',39);lines(r.name_en,'bold 24px sans-serif',32);lines(vesselForms[tableState.forms[id]].join(' / '),'bold 19px sans-serif',26);rule();});
 lines('Composed with Yuan Mei','bold 18px sans-serif',27);lines('Suiyuan Shidan · 1792','bold 18px sans-serif',27);y+=32;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=y;const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,width,y);ctx.fillStyle='black';ctx.textAlign='center';ctx.textBaseline='top';
 for(const c of commands){if(c.type==='text'){ctx.font=c.font;ctx.fillText(c.text,width/2,c.y);}else if(c.type==='rule'){ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(margin,c.y);ctx.lineTo(width-margin,c.y);ctx.stroke();}else{const svg=tableState.diagram.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/stroke-width="1.5"/g,'stroke-width="3"').replace(/stroke-width="1"/g,'stroke-width="2"');const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});ctx.drawImage(img,42,c.y,300,225);}finally{URL.revokeObjectURL(url);}}}return canvas;
}
async function exportThermalPNG(){try{const canvas=await thermalCanvas();const link=document.createElement('a');link.download='yuan-menu-thermal-384px.png';link.href=canvas.toDataURL('image/png');link.click();}catch(e){alert('Could not export the thermal image. / 無法導出圖片。');console.error(e);}}
let printInProgress=false;
async function printFinalMenu(){if(printInProgress)return;printInProgress=true;const buttons=[...document.querySelectorAll('.proposal-actions button')];buttons.forEach(b=>b.disabled=true);document.getElementById('modal-content').querySelectorAll('[data-print-status]').forEach(el=>el.remove());const message=document.createElement('p');message.dataset.printStatus='true';message.setAttribute('role','status');message.style.textAlign='center';document.getElementById('modal-content').prepend(message);const notify=t=>message.textContent=t;try{notify('Preparing menu…');const client=await import('./print-client.js?v=2');const canvas=await thermalCanvas();await client.submit(canvas,notify);notify('Menu sent to printer.');showFarewell();}catch(e){notify('Print failed: '+e.message+' — ask staff before retrying.');console.error(e);}finally{printInProgress=false;buttons.forEach(b=>b.disabled=false);}}
menuItems.file.push({name:'Printer Setup (Staff)',action:async()=>{try{const client=await import('./print-client.js?v=2');await client.login();showModal('Printer Setup','iPad signed in.');}catch(e){showModal('Printer Setup',e.message);}}});


function showFarewell(){showModal('Farewell / 後會有期','');const root=document.getElementById('modal-content');const farewell=document.createElement('div');farewell.className='farewell';farewell.innerHTML='<h1>後會有期</h1><p><strong>Yuan:</strong> We have composed a meal together, but its true flavor remains beyond this screen.</p><p>The rest is yours.</p><p>此席已成，真味仍在屏幕之外。<br>餘下的，交給你了。</p>';root.append(farewell);actionBar([['Back / 返回',showMenu],['Leave the Garden / 離園',()=>{modal.classList.add('hidden');startConversation();}]]);}
