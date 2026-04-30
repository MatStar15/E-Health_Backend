
//  COOKIE HELPERS
function setCookie(name, value, days = 7) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = "expires=" + date.toUTCString();
    document.cookie = `${name}=${value};${expires};path=/`;
}

function getCookie(name) {
    const nameEQ = name + "=";
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
        let c = cookies[i].trim();
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length);
    }
    return null;
}

//  VERSION HANDELING
const VALID_VERSIONS = [1, 2,3,4]; //NOTE: update this when updating the array in flask app

function getOrAssignVersion() {
    // 1. Check URL params first
    const urlParams = new URLSearchParams(window.location.search);
    const urlVersion = parseInt(urlParams.get('version'));
    if (VALID_VERSIONS.includes(urlVersion)) {
        setCookie('game_version', urlVersion, 7);
        return urlVersion;
    }

    // 3. Fall back to cookie
    const cookieVersion = parseInt(getCookie('game_version'));
    if (VALID_VERSIONS.includes(cookieVersion)) {
        return cookieVersion;
    }

    // 3. Randomly assign and persist
    const randomVersion = VALID_VERSIONS[Math.floor(Math.random() * VALID_VERSIONS.length)];
    setCookie('game_version', randomVersion, 7);
    return randomVersion;
}

// Initialize Session
async function initSession() {
     const version = await getOrAssignVersion();
    try {
        let sessionId = getCookie('session_id');
        if (sessionId) {
            const check = await fetch('/api/check_session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: sessionId })
            });
            if (!check.ok) sessionId = null;
        }

        if (!sessionId) {
            console.log("Assigning version:", version);
            const response = await fetch('/api/start_session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ version })
            });
            const data = await response.json();
            sessionId = data.session_id;
            setCookie('session_id', sessionId, 7);
        }
        document.getElementById('loading').style.display = 'none';
    } catch (e) {
        document.getElementById('error-message').textContent = "Error connecting to server.";
    }
}


// Handle Logging Data
async function logStepData(stepName, data) {
    const sessionId = getCookie('session_id');
    const version = getOrAssignVersion();

    if (!sessionId || version === undefined) {
        console.error("Missing Session ID or Version");
        return;
    }

    await fetch('/api/log_data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            session_id: sessionId,
            version: version,
            log_entry: {
                question: `SURVEY_${stepName}`,
                answer: data,
                timestamp: new Date().toISOString()
            }
        })
    });
}