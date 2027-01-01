import { useEffect, useMemo, useRef, useState } from 'react'
import type { Strategy } from '../data/strategies'
import { Icon } from './Icon'
import { ProficiencyGuide } from './ProficiencyGuide'
import { LessonSlidesFields } from './LessonSlidesFields'
import { RisingLetters } from './motion/RisingLetters'
import { buildStrategyPrompt, defaultValues, getSessionPreferences, speakingTimingOptions, wordBankCountOptions, writingSupportOptions, type Values } from '../lib/prompt'

const promptContextStorageKey = 'language-support-toolkit-prompt-context'
const coreFields = ['GRADE', 'SUBJECT', 'HOME_LANGUAGE']

function getSavedValues(): Values {
  try {
    const saved = window.sessionStorage.getItem(promptContextStorageKey)
    if (!saved) return defaultValues

    const savedValues: unknown = JSON.parse(saved)
    if (!savedValues || typeof savedValues !== 'object' || Array.isArray(savedValues)) return defaultValues
    return { ...defaultValues, ...getSessionPreferences(savedValues as Record<string, unknown>) }
  } catch {
    return defaultValues
  }
}

const labels: Record<string, string> = {
  GRADE: 'Grade level', LEVEL: 'Proficiency range', SUBJECT: 'Subject', HOME_LANGUAGE: 'Home language(s)', SPEAKING_GOAL: 'Speaking goal', WRITING_GOAL: 'Writing goal',
}

const fieldPlaceholders: Record<string, string> = {
  GRADE: 'e.g., Grade 4 or adult learners',
  SUBJECT: 'e.g., Science or mathematics',
  HOME_LANGUAGE: 'e.g., Arabic, Spanish, Mixtec',
  SPEAKING_GOAL: 'e.g., compare two historical interpretations',
  WRITING_GOAL: 'e.g., explain how evidence supports a claim',
}


export function PromptBox({ strategy }: { strategy: Strategy }) {
  const defaultDomain = strategy.slug === 'support-speaking' ? 'Speaking' : strategy.slug === 'scaffold-writing' ? 'Writing' : 'Reading'
  const [values, setValues] = useState<Values>(() => ({ ...getSavedValues(), LANGUAGE_DOMAIN: ['find-language-demands', 'create-lesson-slides', 'translate-a-visual'].includes(strategy.slug) ? '' : defaultDomain }))
  const [copyState, setCopyState] = useState<'idle' | 'copying' | 'success' | 'error'>('idle')
  const manualPrompt = useRef<HTMLTextAreaElement>(null)
  const promptVersion = useRef(0)
  const placeholder = strategy.prompt.match(/\[PASTE [^\]]+\]/)?.[0] || '[PASTE LESSON MATERIAL HERE]'
  const material = strategy.slug === 'translate-a-visual' ? 'visual labels or a description of your visual' : strategy.slug === 'scaffold-writing' ? 'assignment' : strategy.slug === 'adapt-a-text' ? 'lesson text' : 'lesson material'
  const fields = useMemo(() => {
    const templateFields = Array.from(strategy.prompt.matchAll(/{{(.*?)}}/g)).map((match) => match[1])
    return [...coreFields, ...templateFields.filter((field) => field !== 'LEVEL' && !coreFields.includes(field))]
  }, [strategy.prompt])
  const isWordBank = strategy.slug === 'build-a-word-bank'
  const isAdaptText = strategy.slug === 'adapt-a-text'
  const isWriting = strategy.slug === 'scaffold-writing'
  const isSpeaking = strategy.slug === 'support-speaking'
  const isDemands = strategy.slug === 'find-language-demands'
  const isSlides = strategy.slug === 'create-lesson-slides'
  const isVisual = strategy.slug === 'translate-a-visual'
  const prompt = useMemo(() => buildStrategyPrompt(strategy, values), [strategy, values])
  useEffect(() => {
    try {
      window.sessionStorage.setItem(promptContextStorageKey, JSON.stringify(getSessionPreferences(values)))
    } catch {
      // The prompt remains usable when browser storage is unavailable.
    }
  }, [values])
  const update = (key: string, value: string) => {
    promptVersion.current += 1
    setCopyState('idle')
    setValues((current) => ({ ...current, [key]: value }))
  }
  const copy = async () => {
    const version = promptVersion.current
    setCopyState('copying')
    try {
      await navigator.clipboard.writeText(prompt)
      if (version === promptVersion.current) setCopyState('success')
    } catch {
      if (version === promptVersion.current) setCopyState('error')
    }
  }
  return <section className="prompt-panel" aria-labelledby="prompt-title">
    <div className="prompt-heading"><span className="mini-icon"><Icon name="Sparkles" size={20} /></span><div><p className="eyebrow">Copy-ready prompt</p><h2 id="prompt-title">Make this prompt yours</h2></div></div>
    <p className="prompt-intro">{isVisual ? 'Choose your target language, then copy the prompt into your school-approved image-capable AI tool. Attach your original visual there to request a finished bilingual image.' : isSlides ? 'Set your goals and choose useful supports. Then copy your prompt into Canva or your school-approved presentation tool and add your lesson material.' : <>Adjust the details, then copy your prompt into your school-approved AI tool to {isDemands ? 'identify the priorities and a useful first move' : 'create the materials'}.</>}</p>
    <h3 className="builder-section-title">Your lesson</h3>
    <fieldset className="prompt-controls">
      <legend className="sr-only">Customize this prompt</legend>
      {fields.map((field) => <label key={field}><span>{isVisual && field === 'HOME_LANGUAGE' ? 'Target language and script' : labels[field] || field.replaceAll('_', ' ').toLowerCase()}{['HOME_LANGUAGE', 'SPEAKING_GOAL', 'WRITING_GOAL'].includes(field) && !(isVisual && field === 'HOME_LANGUAGE') && <em>Optional</em>}</span><input value={values[field] || ''} placeholder={isVisual && field === 'HOME_LANGUAGE' ? 'e.g., Spanish, Arabic, Simplified Chinese' : fieldPlaceholders[field]} onChange={(event) => update(field, event.target.value)} /></label>)}
    </fieldset>
    <p className="field-help">Add a grade and subject to tailor the prompt, or leave them blank for a general starting point.</p>
    {isVisual && <p className="field-help">Your AI tool will ask for a target language if you leave it blank. The prompt requests its best available image tools; results depend on what that tool supports.</p>}
    {isWordBank && <p className="field-help">Enter a home language for translations, or leave it blank for a column families can complete.</p>}
    {(strategy.slug === 'support-speaking' || strategy.slug === 'scaffold-writing') && <p className="field-help">Leave the goal blank to request an inferred goal from your lesson material. The AI should label its suggestion and ask if more context is needed.</p>}
    {isSlides ? <LessonSlidesFields values={values} update={update} /> : <details className="word-builder-advanced"><summary>More lesson context <span>Optional</span></summary>
      <label className="word-builder-label">Learning objective <span>Optional</span><textarea rows={3} value={values.LEARNING_OBJECTIVE || ''} onChange={event => update('LEARNING_OBJECTIVE', event.target.value)} placeholder="What should students understand or be able to do?" /></label>
      {isDemands && <label className="word-builder-label">How will students show learning? <span>Optional</span><textarea id="demands-response" rows={2} value={values.DEMANDS_RESPONSE || ''} onChange={event => update('DEMANDS_RESPONSE', event.target.value)} placeholder="e.g., compare two graphs aloud, then write a justification using evidence" /></label>}
      {isDemands && <p className="field-help">Leave blank to use the response required by the lesson. Any inferred response should be marked provisional. Add the task and relevant material after pasting into your AI tool.</p>}
      <p className="word-builder-note">{isDemands ? 'Lesson-specific details are' : 'The learning objective is'} not saved in this browser.</p>
    </details>}
    {isSpeaking && <section className="word-builder" aria-labelledby="speaking-builder-title">
      <h3 className="builder-section-title" id="speaking-builder-title">Your conversation</h3>
      <p>Prepare a discussion card students can use with a partner. Add your lesson material after pasting the prompt into your AI tool.</p>
      <label className="word-builder-label" htmlFor="speaking-question">Discussion question <span>Optional</span></label>
      <textarea className="speaking-question-input" id="speaking-question" rows={2} value={values.SPEAKING_QUESTION || ''} onChange={event => update('SPEAKING_QUESTION', event.target.value)} placeholder="e.g., Which explanation best fits the evidence, and why?" />
      <details className="word-builder-advanced"><summary>More speaking choices <span>Optional</span></summary>
        <label className="word-builder-label" htmlFor="speaking-time">Partner rehearsal time</label>
        <select className="speaking-time-input" id="speaking-time" value={values.SPEAKING_TIME || '3'} onChange={event => update('SPEAKING_TIME', event.target.value)}>{speakingTimingOptions.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}</select>
        <p className="field-help">Includes thinking time, both partners’ turns, and time to refine an idea together. Extend it when learners need more time.</p>
        <label className="word-builder-label">Materials students can refer to <span>Optional</span><input value={values.SPEAKING_MATERIALS || ''} onChange={event => update('SPEAKING_MATERIALS', event.target.value)} placeholder="e.g., two source extracts, a labeled diagram, investigation results" /></label>
      </details>
      <p className="word-builder-note">Conversation details are not saved in this browser. Avoid student-identifying details.</p>
    </section>}
    {isWriting && <section className="word-builder" aria-labelledby="writing-builder-title">
      <h3 className="builder-section-title" id="writing-builder-title">Your writing task</h3>
      <p>Help the AI choose a useful next step. Add the assignment and any relevant mentor text or anonymized draft after pasting the prompt into your AI tool.</p>
      <label className="word-builder-label">What have students already done? <span>Optional</span><textarea rows={3} value={values.WRITING_PREPARATION || ''} onChange={event => update('WRITING_PREPARATION', event.target.value)} placeholder="What can they do with and without support? Have they explored examples or helped compose a text together?" /></label>
      <details className="word-builder-advanced"><summary>More writing choices <span>Optional</span></summary>
        <label className="word-builder-label">Text type <span>Optional</span><input value={values.WRITING_TEXT_TYPE || ''} onChange={event => update('WRITING_TEXT_TYPE', event.target.value)} placeholder="e.g., science explanation, historical argument, narrative" /></label>
        <label className="word-builder-label">Purpose <span>Optional</span><input value={values.WRITING_PURPOSE || ''} onChange={event => update('WRITING_PURPOSE', event.target.value)} placeholder="What should the writing help its reader understand or consider?" /></label>
        <label className="word-builder-label">Audience <span>Optional</span><input value={values.WRITING_AUDIENCE || ''} onChange={event => update('WRITING_AUDIENCE', event.target.value)} placeholder="e.g., classmates, a younger class, readers of a school magazine" /></label>
        <label className="word-builder-label">Support to prepare<select value={values.WRITING_SUPPORT || 'auto'} onChange={event => update('WRITING_SUPPORT', event.target.value)}>{writingSupportOptions.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
        <p className="word-builder-note">The AI should check students’ preparation before recommending greater independence.</p>
      </details>
      <p className="word-builder-note">Writing-task details are not saved in this browser. Avoid student-identifying details.</p>
    </section>}
    {isAdaptText && <section className="word-builder" aria-labelledby="adapt-builder-title">
      <h3 className="builder-section-title" id="adapt-builder-title">Add your text in your AI tool</h3>
      <p>Copy the prompt below and paste it into your school-approved AI tool. At the top of that prompt, replace <code>[PASTE LESSON TEXT HERE]</code> with the text you want to adapt. The AI will return the adapted reading first, followed by supports and teacher notes.</p>
      <details className="word-builder-advanced"><summary>More choices <span>Optional</span></summary>
        <label className="word-builder-label">Amount of language support <span>Optional</span><select value={values.ADAPT_SUPPORT || ''} onChange={event => update('ADAPT_SUPPORT', event.target.value)}><option value="">Let the AI suggest support</option><option value="light">Light support</option><option value="moderate">Moderate support</option><option value="substantial">Substantial support</option></select></label>
      </details>
    </section>}
    {isWordBank && <section className="word-builder" aria-labelledby="word-builder-title">
      <h3 className="builder-section-title" id="word-builder-title">Your word bank</h3>
      <p>A premium textbook-style bank with 8–10 words, kid-friendly meanings, teaching images, and a home-language column.</p>
      <p className="word-builder-note">The prompt asks your AI tool to use its best available image generator for polished educational visuals.</p>
      <label className="word-builder-label">Lesson title <span>Optional</span><input value={values.LESSON_TITLE || ''} onChange={event => update('LESSON_TITLE', event.target.value)} placeholder="e.g., Weathering and erosion" /></label>
      <label className="word-builder-label">Number of words<select value={values.WORD_BANK_COUNT || '8–10'} onChange={event => update('WORD_BANK_COUNT', event.target.value)}>{wordBankCountOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <details className="word-builder-advanced"><summary>More choices <span>Optional</span></summary>
        <label className="word-builder-label">Topic <span>Optional</span><input value={values.WORD_BANK_TOPIC || ''} onChange={event => update('WORD_BANK_TOPIC', event.target.value)} placeholder="e.g., Earthquakes" /></label>
        <label className="word-builder-label">Words to consider <span>Optional</span><input value={values.KEY_TERMS || ''} onChange={event => update('KEY_TERMS', event.target.value)} placeholder="e.g., weathering, erosion" /></label>
        <label className="word-builder-label">Preferred output<select value={values.WORD_BANK_FORMAT || 'both'} onChange={event => update('WORD_BANK_FORMAT', event.target.value)}><option value="both">Printable PDF + editable Word document, if supported</option><option value="print">Printable PDF, if supported</option><option value="editable">Editable Word document, if supported</option><option value="content">Table in the response only</option></select></label>
        <p className="word-builder-note">Topic, lesson title, objective, and suggested words are not saved in this browser. Avoid student-identifying details when using your AI tool.</p>
      </details>
    </section>}
    <details className="learner-options">
      <summary>Adjust English language support <span>Optional</span></summary>
      <ProficiencyGuide values={values} defaultDomain={defaultDomain} update={update} />
    </details>
    <h3 className="builder-section-title">Copy your prompt</h3>
    <p className="placeholder-note" id="placeholder-help">{isVisual ? 'Paste the prompt into your AI tool and attach the original diagram, chart, or slide there. You can also add exact labels in the optional source-text area. Review the image and translations before teaching.' : <>After pasting into your AI tool, replace <code>{placeholder}</code>{isAdaptText && ' at the top of the prompt'} with your {material}.{!isWordBank && ' Review every output before teaching.'}</>}</p>
    <div className="prompt-footer prompt-copy-actions"><span className="review-note"><Icon name={isWordBank ? 'Image' : 'Lightbulb'} size={17} />{isWordBank ? 'Four-column visual word bank' : 'Teacher review required'}</span><button className={copyState === 'success' ? 'copy-button copied' : 'copy-button'} onClick={copy} disabled={copyState === 'copying'}><Icon name={copyState === 'success' ? 'Check' : 'Clipboard'} size={17} />{copyState === 'success' ? 'Prompt copied' : copyState === 'copying' ? 'Copying…' : 'Copy customized prompt'}{copyState === 'success' && <RisingLetters homeLanguage={values.HOME_LANGUAGE} />}</button></div>
    <div role="status" aria-live="polite" aria-atomic="true">
      {copyState === 'success' && <div className="copy-success"><Icon name="Check" size={20} /><div><strong>Prompt copied.</strong><span>{isVisual ? 'Open your image-capable AI tool, paste the prompt, and attach your original visual there.' : <>Open your AI tool, paste the prompt, and replace the bracketed placeholder{isAdaptText && ' at the top'} with your {material}.</>}</span></div></div>}
      {copyState === 'error' && <p className="copy-error">Automatic copying was unavailable. Select the prompt below and copy it manually, then paste it into your school-approved AI tool{isVisual ? ' and attach your original visual there.' : <> and replace {placeholder} with your {material}.</>}</p>}
    </div>
    {copyState === 'error' && <div className="manual-copy">
      <label htmlFor="manual-prompt">Your prompt for manual copying</label>
      <textarea id="manual-prompt" ref={manualPrompt} readOnly value={prompt} onFocus={(event) => event.currentTarget.select()} />
      <button className="copy-button" onClick={() => { manualPrompt.current?.focus(); manualPrompt.current?.select() }}>Select prompt to copy manually</button>
      <p>Use your device’s Copy command, or press Ctrl+C (Windows) or Command+C (Mac).</p>
    </div>}
    <details className="prompt-preview"><summary>Preview the full prompt</summary><pre className="prompt-text" tabIndex={0} aria-label="Personalized prompt" aria-describedby="placeholder-help">{prompt}</pre></details>
    <details className="prompt-notes"><summary>Privacy and {isVisual ? 'language' : 'home-language'} guidance</summary><p className="context-note"><Icon name="Check" size={15} /> Grade, subject, language, and support choices are saved only in this browser tab for this session. Lesson-specific details and learner observations are not saved. This site does not collect lesson text.{isVisual && ' Attach images only in your approved AI tool, after removing student-identifying information.'}</p>
    <p className="prompt-language-bridge"><Icon name="Languages" size={16} /> {isVisual ? 'The target language adds a bridge to meaning while keeping English academic labels visible. Use the correct script and review subject-specific translations.' : 'Home language(s) are optional and can provide a bridge to meaning while keeping English academic terms visible.'}</p></details>
  </section>
}
