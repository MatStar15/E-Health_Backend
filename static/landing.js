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

const questionsCOS = [
    "It bothers me when other people neglect my needs.",
    "When making a decision, I take other people’s needs and feelings into account.",
    "I’m not especially sensitive to other people’s feelings.",
    "I don’t consider myself to be a particularly helpful person.",
    "I believe people should go out of their way to be helpful.",
    "I don’t especially enjoy giving others aid.",
    "I expect people I know to be responsive to my needs and feelings.",
    "I often go out of my way to help another person.",
    "I believe it’s best not to get involved in taking care of other people’s personal needs.",
    "I’m not the sort of person who often comes to the aid of others.",
    "When I have a need, I turn to others I know for help.",
    "When people get emotionally upset, I tend to avoid them.",
    "People should keep their troubles to themselves.",
    "When I have a need that others ignore, I’m hurt."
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
    "I look at the photo albums of other users.",
    "I look at the profiles/pages of the users, or read through them.",
    "I look at the stories of my friends/my subscriptions.",
    "I read private messages that other users send me.",
    "I read entries on the chronicles and personal pages of other users.",
    "I read through the comments on other users’ pictures.",
    "I read the comments on my own pictures.",
    "I look at links or video clips posted on other people’s profile pages.",
    "I look at the profile pages of my relatives.",
    "I look at the “newsfeed” to see the latest activities of other users.",
    "I read entries on my own chronicle.",
    "I create events or invite users to events.",
    "I post links or video clips myself.",
    "I post photos of my family.",
    "I create groups.",
    "I post photos.",
    "I respond to event invitations.",
    "I create highlights."
];

const questionsGEQ = [
    "I would like to spend time playing the game.",
    "My ability to perceive the environment surrounding me decreases while playing the game.",
    "When I am playing the game, I feel as if I have experienced the context of the game in person...",
    "I like the appearance and style of the game.",
    "I am impatient when someone interrupts me to play the game.",
    // ... (Add the remaining questions from GEQ doc here)
    "The time I spend playing the game is more than I expected."
];

const socialMediaApps = ["X (Twitter)/Bluesky", "Instagram", "Facebook", "TikTok", "Reddit"];

// Helper to create Likert HTML
// Helper to create Likert HTML
function createLikert(questions, parentId, range, labels) {
    const container = document.getElementById(parentId);
    if(!container) return;

    questions.forEach((q, index) => {
        const qDiv = document.createElement('div');
        qDiv.className = 'question-block';
        qDiv.innerHTML = `<p>${index + 1}. ${q}</p>`;

        const scaleDiv = document.createElement('div');
        scaleDiv.className = 'likert-scale';

        for (let i = 1; i <= range; i++) {
            let label = i; // Default to the number

            if (labels) {
                // Logic Check: Did we provide a label for EVERY option?
                if (labels.length === range) {
                    label = labels[i-1]; // Use the explicit label (e.g., "Sort of")
                }
                // Or did we only provide Start/End anchors?
                else {
                    if (i === 1) label = labels[0];
                    else if (i === range) label = labels[1];
                }
            }

            scaleDiv.innerHTML += `
                <div class="likert-option">
                    <input type="radio" name="${parentId}_${index}" value="${i}" required>
                    <br>${label}
                </div>
            `;
        }
        qDiv.appendChild(scaleDiv);
        container.appendChild(qDiv);
    });
}

// Initialize Session
async function initSession() {
    try {
        const response = await fetch('/api/start_session', { method: 'POST' });
        const data = await response.json();
        sessionStorage.setItem('session_id', data.session_id);
        document.getElementById('loading').style.display = 'none';
    } catch (e) {
        document.getElementById('error-message').textContent = "Error connecting to server.";
    }
}

// Handle Logging Data
async function logStepData(stepName, data) {
    const sessionId = sessionStorage.getItem('session_id');
    if (!sessionId) return;

    await fetch('/api/log_data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            session_id: sessionId,
            log_entry: {
                question: `SURVEY_${stepName}`,
                answer: data,
                timestamp: new Date().toISOString()
            }
        })
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const isPostGame = window.location.pathname.includes('post-game');

    if (!isPostGame) {
        initSession();
        createLikert(questions5C, '5c-questions', 7, ['Strongly Disagree (1)', 'Strongly Agree (7)']);
        createLikert(questionsCOS, 'cos-questions', 7, ['Extremely Uncharacteristic', 'Extremely Characteristic']);
        createLikert(questionsEHEALS, 'eheals-questions', 5, ['Strongly Disagree (1)', 'Strongly Agree (7)']);

        const smaqLabels = ["Never", "Rarely", "Sometimes", "Often", "Very often"];
        createLikert(questionsSMAQ, 'smaq-questions', 5, smaqLabels);
    } else {
        createLikert(questionsGEQ, 'geq-questions', 3, ['No','Sort of', 'Yes']); // Using 1=No, 2=Sort of, 3=Yes logic or just radios
        createLikert(questionsEHEALS, 'eheals-post-questions', 5, ['Strongly Disagree (1)', 'Strongly Agree (7)']);

        // Social Media Time
        const smContainer = document.getElementById('social-time-questions');
        if (smContainer) {
            socialMediaApps.forEach(app => {
                const div = document.createElement('div');
                div.className = 'question-block';
                div.innerHTML = `<label>${app}</label>
                <select name="sm_${app}" required>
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
                    // Handle radio groups: check if at least one in group is checked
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

            // 2. Collect and Log Data
            const formData = {};
            const allInputs = currentDiv.querySelectorAll('input, select, textarea');
            allInputs.forEach(i => {
                if (i.type === 'radio' && i.checked) formData[i.name] = i.value;
                if (i.type === 'checkbox' && i.checked) formData[i.id] = true;
                if (i.type === 'text' || i.type === 'number' || i.tagName === 'SELECT') formData[i.name || i.id] = i.value;
            });

            await logStepData(currentDiv.dataset.step, formData);

            // 3. Advance
            currentDiv.classList.remove('active');
            currentStep++;
            if (currentStep < steps.length) {
                steps[currentStep].classList.add('active');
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
            // Log final step
            // ... (Similar collection logic as above for final step) ...

            const currentDiv = steps[currentStep];
            const formData = {}; // Collect final step data here
             const allInputs = currentDiv.querySelectorAll('input, select, textarea');
            allInputs.forEach(i => {
                if (i.type === 'radio' && i.checked) formData[i.name] = i.value;
                if (i.tagName === 'SELECT') formData[i.name] = i.value;
            });
            await logStepData(currentDiv.dataset.step, formData);

            // Redirect
            if (!isPostGame) {
                // Redirect to Mini-game with name and session
                // const name = document.getElementById('participant-name').value;
                const sessionId = sessionStorage.getItem('session_id');
                // name=${encodeURIComponent(name)}&
                window.location.href = `/minigame?session=${encodeURIComponent(sessionId)}`;
            } else {
                alert("Thank you for participating!");
                window.location.href = "/"
            }
        });
    }
});