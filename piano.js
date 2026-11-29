
// POSTAVKE ZVUKA

let audioContext = null;


// FUNKCIJA ZA POKRETANJE AUDIO SUSTAVA

function getAudioContext() {

    if (!audioContext) {

        audioContext = new AudioContext();

    }

    if (audioContext.state === "suspended") {

        audioContext.resume();

    }

    return audioContext;

}


// PRETVARANJE MIDI BROJA U FREKVENCIJU

function midiToFrequency(midiNumber) {

    return 440 * Math.pow(2, (midiNumber - 69) / 12);

}


// FUNKCIJA ZA REPRODUKCIJU NOTE

export function playNote(midiNumber, duration = 0.6) {

    const context = getAudioContext();

    // ODREĐIVANJE FREKVENCIJE NOTE

    const frequency = midiToFrequency(midiNumber);


    // STVARANJE OSCILATORA

    const oscillator = context.createOscillator();

    oscillator.type = "triangle";

    oscillator.frequency.setValueAtTime(
        frequency,
        context.currentTime
    );


    // KONTROLA GLASNOĆE

    const gainNode = context.createGain();

    gainNode.gain.setValueAtTime(
        0,
        context.currentTime
    );

    gainNode.gain.linearRampToValueAtTime(
        0.25,
        context.currentTime + 0.02
    );

    gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        context.currentTime + duration
    );


    // POVEZIVANJE AUDIO ELEMENATA

    oscillator.connect(gainNode);

    gainNode.connect(context.destination);


    // POKRETANJE I ZAUSTAVLJANJE ZVUKA

    oscillator.start(context.currentTime);

    oscillator.stop(context.currentTime + duration);

}


// FUNKCIJA ZA REPRODUKCIJU NOTE IZ NAZIVA

export function playMidiNote(midiNumber) {

    playNote(midiNumber, 0.6);

}
