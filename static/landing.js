console.log("landing.js v2 loaded");

// Data Definitions based on uploaded docs
const questions5C = [
    "I am completely confident that vaccines are safe.",
    "Vaccinations are effective.",
    "Regarding vaccines, I am confident that public authorities decide in the best interest of the community.",
    "Vaccination is unnecessary because vaccine-preventable diseases are not common anymore.",
    "My immune system is so strong, it also protects me against diseases.",
    "Vaccine-preventable diseases are not so severe that I should get vaccinated.",
    "Everyday stress prevents me from getting vaccinated.",
    "For me, it is inconvenient to receive vaccinations.",
    "Visiting the doctor’s makes me feel uncomfortable; this keeps me from getting vaccinated.",
    "When I think about getting vaccinated, I weigh benefits and risks to make the best decision possible.",
    "For each and every vaccination, I closely consider whether it is useful for me.",
    "It is important for me to fully understand the topic of vaccination, before I get vaccinated.",
    "When everyone is vaccinated, I don’t have to get vaccinated, too.",
    "I get vaccinated because I can also protect people with a weaker immune system.",
    "Vaccination is a collective action to prevent the spread of diseases."
];

const questionsEHEALS = [
    "How useful do you feel the Internet is in helping you in making decisions about your health?",
    "How important is it for you to be able to access health resources on the Internet?",
    "I know what health resources are available on the Internet",
    "I know where to find helpful health resources on the Internet",
    "I know how to find helpful health resources on the Internet",
    "I know how to use the Internet to answer my questions about health",
    "I know how to use the health information I find on the Internet to help me",
    "I have the skills I need to evaluate the health resources I find on the Internet",
    "I can tell high quality health resources from low quality health resources on the Internet",
    "I feel confident in using information from the Internet to make health decisions"
];

const questionsSMAQ = [
    "I look at the photos/videos of other users.",
    "I look at the profiles/pages of the users, or read through them.",
    "I look at the stories of my friends/my subscriptions.",
    "I read private messages that other users send me.",
    "I read entries and personal pages of other users.",
    "I read through the comments on other users’ pictures.",
    "I read the comments on my own photos/videos.",
    "I look at links or photos/videos posted on other people’s profile pages.",
    "I look at the profile pages of my relatives.",
    "I look at the “newsfeed” to see the latest activities of other users.",
    "I read entries on my own profile page.",
    "I create events or invite users to events.",
    "I post links or photos/videos of myself.",
    "I post photos/videos of my family.",
    "I create groups.",
    "I post photos/videos.",
    "I respond to event invitations.",
    "I create highlights."
];

const questionsEnjoy = [
    "This game allowed me to develop new skills",
    "This game was pleasurable to me",
    "I lost track of what was going on outside of the game",
    "I felt connected with others during the game",
    "The game made me feel happy",
    "I felt very capable during the game",
    "I felt challenged, but not over-challenged, during the game",
    "I liked interacting with others during the game",
    "The game was fun",
    "I improved my skills while playing the game",
    "I am good at the game",
    "I forgot what was going on around me during the game",
    "I lost track of time during the game",
    "When I played the game, I thought about nothing else.",
    "During the game I could get better at doing it.",
    "I cooperated with others during the game",
    "I liked playing the game",
    "I felt challenged, but not under-challenged, during the game",
    "The game was a shared effort with others.",
    "I lost track of what was going on around me during the game.",
    "I felt close to others when I played the game",
    "I felt like I did a good job playing the game",
    "I was proficient at playing the game.",
    "I felt competent at playing the game",
    "The game made me feel good."
];

// NEW: Transportation Scale – Short Form (TS-SF)
const questionsTSSF = [
    "I could picture myself in the scene of the events described in the narrative.",
    "I was mentally involved in the narrative while reading it.",
    "I wanted to learn how the narrative ended.",
    "The narrative affected me emotionally.",
    "While reading the narrative I had a vivid image of Wiz.",
    "While reading the narrative I had a vivid image of the Magic World where it happened."
];

// NEW: Game Experience Questionnaire (GEQ)
const questionsGEQ = [
    "I felt content",
    "I felt skillful",
    "I was interested in the game's story",
    "I thought it was fun",
    "I was fully occupied with the game",
    "I felt happy",
    "It gave me a bad mood",
    "I thought about other things",
    "I found it tiresome",
    "I felt competent",
    "I thought it was hard",
    "It was aesthetically pleasing",
    "I forgot everything around me",
    "I felt good",
    "I was good at it",
    "I felt bored",
    "I felt successful",
    "I felt imaginative",
    "I felt that I could explore things",
    "I enjoyed it",
    "I was fast at reaching the game's targets",
    "I felt annoyed",
    "I felt pressured",
    "I felt irritable",
    "I lost track of time",
    "I felt challenged",
    "I found it impressive",
    "I was deeply concentrated in the game",
    "I felt frustrated",
    "It felt like a rich experience",
    "I lost connection with the outside world",
    "I felt time pressure",
    "I had to put a lot of effort into it"
];

const socialMediaApps = ["X (Twitter)/Bluesky", "Instagram", "Facebook", "TikTok", "Reddit"];

// Labels
const sevenPointLabels = ['Strongly Disagree', 'Moderately Disagree', 'Slightly Disagree', 'Nor Agree nor Disagree', 'Slightly Agree', 'Moderately Agree', 'Strongly Agree'];
const eHealsLabels =  ['Strongly Disagree', 'Disagree', 'Undecided', 'Agree', 'Strongly Agree'];
const ehealsLabels1 = ['Not useful at all', 'Not useful', 'Unsure', 'Useful', 'Very Useful'];
const ehealsLabels2 = ['Not important at all', 'Not important', 'Unsure', 'Important', 'Very important'];
const ehealsLabels3 = ['Strongly Disagree', 'Disagree', 'Undecided', 'Agree', 'Strongly Agree'];

const tssfLabels = ['Not at all', 'Slightly', 'Somewhat', 'Neutral', 'Quite a bit', 'Very', 'Very much'];
const geqLabels = ['Not at all', 'Slightly', 'Moderately', 'Fairly', 'Extremely'];
const smaqLabels = ["Never", "Rarely", "Sometimes", "Often", "Very often"];





// FOR GENERATING QUESTION DYNAMICALLY

function createLikert(questions, parentId, range, labels, startIndex = 0) {
    const container = document.getElementById(parentId);
    if (!container) return;

    questions.forEach((q, index) => {
        const actualIndex = startIndex + index;
        const qDiv = document.createElement('div');
        qDiv.className = 'question-block';
        qDiv.innerHTML = `<p>${actualIndex + 1}. ${q}</p>`;

        const scaleDiv = document.createElement('div');
        scaleDiv.className = 'likert-scale';

        for (let i = 1; i <= range; i++) {
            let label = i;

            if (labels) {
                if (labels.length === range) {
                    // ✅ One label per point — use all of them
                    label = labels[i - 1];
                } else {
                    // Only endpoints are labelled (3-element array)
                    if (i === 1) label = labels[0];
                    else if (i === range) label = labels[labels.length - 1]; // ✅ was labels[1]
                    // middle points stay numeric
                }
            }

            scaleDiv.innerHTML += `
                <div class="likert-option">
                    <input type="radio" name="${parentId}_${actualIndex}" value="${i}" required>
                    <br>${label}
                </div>
            `;
        }
        qDiv.appendChild(scaleDiv);
        container.appendChild(qDiv);
    });
}


document.addEventListener('DOMContentLoaded', () => {
    const isPostGame = window.location.pathname.includes('post-game');

    if (!isPostGame) {
        initSession();
        createLikert(questions5C, '5c-questions', 7, sevenPointLabels);
        // Q1 – "How useful..." → Not useful at all … Very Useful
        createLikert([questionsEHEALS[0]], 'eheals-questions', 5, ehealsLabels1, 0)
        // Q2 – "How important..." → Not important at all … Very important
        createLikert([questionsEHEALS[1]], 'eheals-questions', 5, ehealsLabels2, 1);
        // Q3–Q10 – knowledge/skill statements → Strongly Disagree … Strongly Agree
        createLikert(questionsEHEALS.slice(2), 'eheals-questions', 5, ehealsLabels3, 2);
        createLikert(questionsSMAQ, 'smaq-questions', 5, smaqLabels);
    } else {
        createLikert(questionsEnjoy, 'enjoy-questions', 7, sevenPointLabels);

        // Render new Post-Game Scales
        createLikert(questionsTSSF, 'tssf-questions', 7, tssfLabels);
        createLikert(questionsGEQ, 'geq-questions', 5, geqLabels);

        createLikert([questionsEHEALS[0]], 'eheals-post-questions', 5, ehealsLabels1, 0);
        createLikert([questionsEHEALS[1]], 'eheals-post-questions', 5, ehealsLabels2, 1);
        createLikert(questionsEHEALS.slice(2), 'eheals-post-questions', 5, ehealsLabels3, 2);

        // Social Media Time
        const smContainer = document.getElementById('social-time-questions');
        if (smContainer) {
            socialMediaApps.forEach(app => {
                const div = document.createElement('div');
                div.className = 'question-block';
                div.innerHTML = `<label>${app}</label>
                <select name="sm_${app}" required>
                    <option value="">Select an option</option>
                    <option value="Never">Never</option>
                    <option value="<15m">Less than 15 minutes</option>
                    <option value="15-30m">Between 15 minutes and 30 minutes</option>
                    <option value="30m-1h">Between 30 minutes and 1 hour</option>
                    <option value="1h-2h">Between 1 hour and 2 hours</option>
                    <option value=">4h">More than 4 hours</option>
                </select>`;
                smContainer.appendChild(div);
            });
        }
    }

    // Navigation Logic
    const steps = document.querySelectorAll('.survey-step');
    let currentStep = 0;
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = isPostGame ? document.getElementById('finish-btn') : document.getElementById('submit-btn');

    if (nextBtn) {
        nextBtn.addEventListener('click', async () => {
            // 1. Validate current step
            const currentDiv = steps[currentStep];
            const inputs = currentDiv.querySelectorAll('input[required], select[required]');
            let valid = true;
            inputs.forEach(i => {
                if ((i.type === 'checkbox' || i.type === 'radio') && !i.checked) {
                    if (i.type === 'radio') {
                        const group = currentDiv.querySelectorAll(`input[name="${i.name}"]:checked`);
                        if (group.length === 0) valid = false;
                    } else {
                        valid = false;
                    }
                } else if (i.type !== 'checkbox' && i.type !== 'radio' && !i.value) {
                    valid = false;
                }
            });

            if (!valid) {
                alert("Please answer all required questions.");
                return;
            }

            // 3. Collect and Log Data
            const formData = {};
            const allInputs = currentDiv.querySelectorAll('input, select, textarea');
            allInputs.forEach(i => {
                if (i.type === 'radio' && i.checked) formData[i.name] = i.value;
                if (i.type === 'checkbox' && i.checked) formData[i.id] = true;
                if (['text', 'number', 'textarea'].includes(i.type) || i.tagName === 'SELECT' || i.tagName === 'TEXTAREA') {    formData[i.name || i.id] = i.value; }
            });

            await logStepData(currentDiv.dataset.step, formData);

            // 3. Advance
            currentDiv.classList.remove('active');
            currentStep++;
            if (currentStep < steps.length) {
                steps[currentStep].classList.add('active');
                window.scrollTo(0, 0); // Reset scroll to top
                if (currentStep === steps.length - 1) {
                    nextBtn.style.display = 'none';
                    submitBtn.style.display = 'inline-block';
                }
            }
        });
    }

    if (submitBtn) {
        submitBtn.addEventListener('click', async (e) => {
            e.preventDefault();

            // Validate Final Step before Submitting
            const currentDiv = steps[currentStep];
            const inputs = currentDiv.querySelectorAll('input[required], select[required]');
            let valid = true;
            inputs.forEach(i => {
                if ((i.type === 'checkbox' || i.type === 'radio') && !i.checked) {
                    if (i.type === 'radio') {
                        const group = currentDiv.querySelectorAll(`input[name="${i.name}"]:checked`);
                        if (group.length === 0) valid = false;
                    } else {
                        valid = false;
                    }
                } else if (i.type !== 'checkbox' && i.type !== 'radio' && !i.value) {
                    valid = false;
                }
            });

            if (!valid) {
                alert("Please answer all required questions.");
                return;
            }

            const formData = {};
            const allInputs = currentDiv.querySelectorAll('input, select, textarea');
            allInputs.forEach(i => {
                if (i.type === 'radio' && i.checked) formData[i.name] = i.value;
               if (i.tagName === 'SELECT' || i.tagName === 'TEXTAREA') formData[i.name] = i.value;
            });
            await logStepData(currentDiv.dataset.step, formData);

            // Redirect
            if (!isPostGame) {
                const sessionId = sessionStorage.getItem('session_id') || getCookie('session_id');
                window.location.href = `/minigame?session=${encodeURIComponent(sessionId)}`;
            } else {
                alert("Thank you for participating!");
                window.location.href = "/"
            }
        });
    }
});