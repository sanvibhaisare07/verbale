# VERBALÉ | Website feature report

**The Art of Expression** · 60-day edition · Quotebook edition · based on [d31eff5](https://github.com/sanvibhaisare07/verbale/commit/d31eff5)

[Open the illustrated PDF](output/pdf/Verbale-Feature-Report.pdf)

This report follows the running Next.js application. It covers what a learner can do, what counts towards progress, where work is stored and which features depend on other services.

## 01. The website at a glance

VERBALÉ is a personal English practice notebook. Each day combines close study of language with writing, speaking and a quiz. The course stays in the same order for every learner. Practice choices, saved work, mistakes and future review dates accumulate in an individual notebook.

### What a learner can do

- **Study language in context.** Browse 60 days of words, idioms, pronunciation targets, collocations, word comparisons and expressions. Listen, annotate, mark difficult items and practise using them.
- **Produce work.** Draft arguments, write scenes, refine sentences, give short talks, rehearse readings and keep revisions. A separate debate view uses the daily writing question.
- **Retrieve from memory.** Take a complete daily quiz, return to missed items and schedule later reviews. Eleven assessment days combine recall with original written and spoken work.
- **Inspect progress.** Compare first attempts, submitted work, recall stages, recurring language and, when available, evaluations.
- **Keep control of the notebook.** Work locally, export an independent copy and choose whether to use a connected account.

### Availability by environment

| Mode | What it makes available |
| --- | --- |
| Local guest | Course, drafts, submissions, quizzes, reviews, personal entries, local reports and exports. |
| Compatible browser | Production offline cache, device voices, microphone recording and optional dictation. Support varies by device. |
| Connected Supabase project | Email sign-in, account sync, private recording uploads and cloud account management. |
| Configured AI service | Requested evaluations, vocabulary suggestions and debate replies. Requires sign-in and an available quota. |

> **Release boundary.** The account and AI workflows are implemented. The checks behind this report used an isolated database and simulated provider responses. Live cloud availability remains unverified.

## 02. Screen directory

The 23 destinations include seven numbered links and The Quotebook in the primary menu. **More practice & settings** opens the remaining groups. On smaller screens, open **Menu** first.

| Menu | Screen | What opens |
| --- | --- | --- |
| 00 | Overview | Current day, task cards, progress, reviews and calendar. |
| 01 | Vocabulary | The day’s 16 or 17 advanced headwords. |
| 02 | Writing | A position, an objection and a draft editor. |
| 03 | Speaking | A one-minute speaking task with recording tools. |
| 04 | Pronunciation | Five readings with stress and transcription. |
| 05 | Idioms | Ten expressions, examples and guidance. |
| 06 | Today’s Quiz | Core or Extended retrieval practice. |
| Library | The Quotebook | Daily reading, search, personal quotations and collections. |
| Learn | Collocations | Adjective and noun combinations. |
| Learn | Lexical precision | Four competing words for one situation. |
| Learn | Articulate expressions | Language for particular conversational purposes. |
| Learn | Personal lexicon | The learner’s own searchable collection. |
| Retain | Daily review | Cards whose next review has arrived. |
| Retain | Weakness bank | Flagged items, misses and feedback exercises. |
| Retain | Assessments | Eleven recall and production checkpoints. |
| Retain | Progress & report | Study counts, trends, history and export. |
| Express | Literary expression | Creative prompts focused on craft. |
| Express | Sentence refinement | A sentence to revise without changing its intent. |
| Express | Impromptu | A concealed topic and timed response. |
| Express | Elocution | A marked reading for pauses and emphasis. |
| Express | Debate | An argument, opposing response and closing round. |
| Account | Settings | Sign-in, routine, voice, recordings and reset. |
| Account | Backup / restore | Exports, import preview, recovery and audio files. |

## 03. Overview and navigation

The first screen answers three questions. Which day am I on? What is left to do? What should I revisit? The date follows the chosen time zone. The programme day follows completed work, so a missed calendar day does not skip a lesson.

### Finding your place

- **Current-day panel.** Shows the first unfinished day, programme percentage, days completed and a progress bar. The sidebar repeats the programme position.
- **Three summary cards.** Days completed and overall progress open the report. Words learned opens Vocabulary. This count uses vocabulary cards deliberately marked as studied.
- **Daily cards.** Each card has a number, a short instruction and an arrow or check mark. Select it to open the chosen day’s activity. A completed day offers a continuation link or, at the end, the programme report.
- **Quiz and review shortcuts.** Before starting, the quiz panel counts new core questions. Later it summarises the most recent daily session, including pending answers and retries. A second shortcut shows how many reviews are due.
- **Progress shortcuts.** Read the current and best streaks, retained and mastered word counts, assessment link and report link. The footer links to account settings and content credits.

> **Where Idioms lives.** The sidebar and daily task cards use the same sequence. Idioms is step 05, immediately before Today’s Quiz at 06.

## 04. Calendar and completion rules

Use **Your 60-day journey** to open any assigned day. Wine marks completion, a dot indicates activity and an underline marks a day with reviews due. The **Practice day** selector works inside programme screens. **Current day** returns to the first unfinished day.

| Required activity | What awards the check mark |
| --- | --- |
| Vocabulary | Mark every assigned vocabulary card learned. |
| Writing | Submit a nonempty response for the day. An editable draft alone does not count. |
| Speaking | Submit transcript text or practice notes. A recording alone does not complete Speaking. |
| Pronunciation | Mark all five assigned pronunciation cards learned. |
| Idioms | Mark all ten assigned idioms learned. |
| Today’s Quiz | Clear the full Core or Extended queue. Due reviews and assessments have separate sessions. |

### How the figures change

- The **default programme** has 360 required activities across 60 days. Each activity carries the same weight regardless of how many cards it contains. Six checks complete one day.
- **Overall progress** is the percentage of all required activities finished, rounded to the nearest whole percent. Three checks can show 1% while completed days still reads zero.
- **Preview** lets you inspect a later day. Opening it leaves the current day unchanged. Work deliberately completed there counts towards that day.
- **Edit routine** adds up to seven required activities across the whole programme. With all seven enabled there are 780 checks. Past work remains, but a previously completed day can reopen.
- **Streaks** use dates with recorded actions, including marking a card, answering a question, submitting work or saving a take. Merely visiting a page does not record practice.

> A day can be complete while cards from it are still due for review. The calendar tracks both states.

## 05. Inside the word database

The published course has **3,340 records**. Of these, 2,980 are study items and 360 are production prompts. One record represents one assigned task or card. A word can appear in more than one kind of practice.

| Collection | Per day | Total |
| --- | --- | --- |
| Vocabulary | 16 or 17 | 1,000 |
| Idioms | 10 | 600 |
| Collocations | 10 | 600 |
| Pronunciation | 5 | 300 |
| Articulate expressions | 5 | 300 |
| Lexical precision | 3 sets | 180 |
| Writing | 1 | 60 |
| Speaking | 1 | 60 |
| Literary expression | 1 | 60 |
| Sentence refinement | 1 | 60 |
| Impromptu | 1 | 60 |
| Elocution | 1 | 60 |

### What the totals mean

Forty days have 17 headwords and twenty have 16. The vocabulary list contains 384 estimated C1 and 616 estimated C2 entries. Of the 300 pronunciation targets, 298 also appear as vocabulary headwords. The two activities keep separate learning records. Debate reuses the writing topic. Generated questions and personal entries sit outside the 3,340 count.

### Files and sources

The app reads [course.json](public/course.json). The [alphabetical CSV](public/vocabulary.csv) contains the 1,000 vocabulary records with 13 columns, including two examples per word and source credits. [Source notes](CONTENT_SOURCES.md) identify English Wiktionary via Kaikki, WordNet, ipa-dict, Tatoeba and editorial contributions.

> Levels and registers are teaching estimates. Completing the course or receiving a high quiz score does not confer a CEFR qualification.

## 06. Study tools shared across lessons

The six study collections use a common reader. The controls below follow the learner from Vocabulary to Idioms, Pronunciation, Collocations, Lexical precision and Articulate expressions.

### Find a card

- **Scope** switches between the selected day and all 60 days. Search matches text within the term or meaning, ignoring capitalisation.
- **Level** filters vocabulary by C1 or C2. **Register** appears where the collection has labels. Multiple filters work together.
- **Learning state** includes Unlearned, Learned, Saved, Difficult, Familiar, Recognised, Retained and Mastered. Learned checks deliberate study. The other memory stages use retrieval evidence.
- **List view** shows each matching term with its day and stage. Select a row to return to the full card. No matches produces a suggestion to widen the search.

### Act on a card

| Control | Result |
| --- | --- |
| Save | Toggle a bookmark for later filtering. |
| Difficult | Flag an item for focused review. Recent failures can also place it in the Difficult filter. |
| Listen | Request a device reading using the preferred language and speed. |
| Mark learned | Record study, schedule a new card if needed and move to the next unstudied match, wrapping through the results. |
| Previous / Next | Browse without granting study credit. The last card offers a return to Overview. |
| Personal notes | Keep a note attached to this item in the notebook. |
| Review history | Inspect the next due date and past answers, including timestamps, misses and retries. |

> The counter and progress bar above the card describe the filtered results. Clear filters before deciding how much of the whole day remains.

## 07. Vocabulary in practice

Vocabulary gives each headword a meaning, grammatical role, pronunciation, usage guidance and examples. The information is grouped around a single decision for the learner. Could I use this word accurately in a sentence of my own?

### Reading the first card

Day 1 opens with **perspicacious**. The card identifies it as an adjective, shows the course’s C2 estimate and gives a reading with stress on the third syllable. “Perspicacious observer” gives a natural word partner. The examples illustrate someone noticing a detail others might miss.

| Card detail | How to use it |
| --- | --- |
| Main and further senses | Start with the sense illustrated by the examples. A further meaning appears when available. |
| Word partners | Practise the headword inside a short phrase, such as “perspicacious observer”. |
| Usage note | Check the nuance before replacing a more familiar word. Here, the word suggests seeing into a complex situation. |
| Related language and contrasts | Compare a close paraphrase and any available contrasts. Substitution depends on context. |
| Forms and pronunciation | Review available inflections, spelling divisions or a reading guide. Listen for the stressed syllable. |
| Source link | Check the attribution and licence information behind the material. |

> **Try it.** Write one sentence describing what an observer noticed. Replace “perspicacious” with “careful”. Which version better explains that the observer understood the significance of the detail?

## 08. Idioms and appropriate use

Open **05 Idioms** for ten expressions on the selected day. Each entry has a meaning, at least two examples and a usage note. Notes can identify a fixed preposition, the role of a changing pronoun, a regional use or a tone that might cause offence.

### Five ways to explore the collection

| Register label | Entries | What to listen for |
| --- | --- | --- |
| Literary | 150 | Imagery, cultural references and figurative meaning. |
| Conversational | 150 | Familiar expressions and informal replies. |
| Professional | 100 | Phrases used around decisions, action and negotiation. |
| Social & emotional | 100 | How the phrase conveys a feeling or relationship. |
| Rhetorical | 100 | How an expression frames an argument or judgement. |

### From recognition to use

**Poisoned chalice** opens Day 1. A job that appears desirable and later saddles the holder with serious problems fits the image. A task that looks dreadful from the outset misses the contrast. The learner can save the phrase, note a situation where it fits, and submit a sentence for later review.

The same day includes “gild the lily”, “tilt at windmills”, “throw down the gauntlet” and “feet of clay”. A quiz may ask for the meaning, an omitted word or the complete entry. The learning card and the quiz have separate completion rules.

> **Practical distinction.** Finishing the ten idiom questions clears part of the quiz. The Idioms check mark comes from marking all ten lesson cards learned.

## 09. Pronunciation and listening

Five daily cards pair a written word with its pronunciation. They combine International Phonetic Alphabet transcription, a syllable guide, stress placement, example language and a Listen control.

### How to rehearse

1. **Read the guide.** On Day 1, “anathema” is shown as “uh-NATH-uh-muh”. The second syllable takes the main stress. Capitals in the approximate reading make it easy to locate.
2. **Listen at normal speed.** Compare the spoken word with the transcription. Where both regional forms are available, the card can show British and American readings.
3. **Slow down.** Settings allows playback from 0.5 to 1.5 times normal speed. Repeat at half speed, then use the word in an example sentence.
4. **Return later.** A quiz can ask for the stressed syllable, a matching transcription, a word identified from audio or a spelling produced from the transcription.

### What depends on the browser

The site asks the device for a British or American English voice. Available voices and their pronunciation vary. When a regional transcription is missing the card uses the main transcription. Audio questions include **Use IPA instead**. The stress guide describes the course reading.

> Listening and matching test recognition. For playback of your own voice, open Speaking or Elocution. The website does not assign an acoustic pronunciation or accent score.

## 10. Three extended language collections

These lessons expand the daily quiz by 18 items. Any of the three can also become a required daily study activity in Settings.

### Collocations

Ten adjective and noun combinations a day make 600 across the course. Each pair includes a meaning clue and two example sentences. For **tacit acquiescence**, the missing adjective expresses something left unspoken. In a gap question the learner supplies the adjective. A full recall question can require both words.

### Lexical precision

Three situations each day place four related words in competition. The study card shows the alternatives, the intended choice and a reason. In a Day 1 example, a raised eyebrow conveys superiority. **Supercilious** fits because the expression alone conveys contempt. The nearby choices include condescending, patronising and pretentious.

### Articulate expressions

Five expressions a day give 300 ways to handle specific speaking situations. Each has a situational cue and a functional label. “I read the evidence differently” offers a way to disagree about shared information.

| Purpose | Course labels |
| --- | --- |
| Making a position clear | Disagreement, clarification, qualification |
| Managing tone | Diplomacy, criticism, emotional articulation |
| Reasoning with others | Persuasion, defending an argument, acknowledging counterarguments |
| Stating limits | Intellectual uncertainty |

> An Extended quiz includes all three collections even if none is required for daily completion. Changing the routine and choosing a quiz mode are independent actions.

## 11. Original sentences and definitions

Open **Practise using this language** on a study card. The panel shows the number of saved responses for that item. It lets the learner practise either explaining an expression or putting it into a new situation.

| Choice | What the learner supplies | What the record shows |
| --- | --- | --- |
| Sentence | An original use in context. | The answer, date and any evaluation of how naturally it fits. |
| Definition | A paraphrase of the meaning. | An explanation that can be reviewed for accuracy. |
| Personal notes | A private reminder, association or question. | A single editable note attached to the item. |

### What happens after saving

The text field keeps a draft for that card. **Save response** adds a dated entry and clears the field for another try. Older entries remain available within the same panel. This is separate from the daily Writing and Speaking submissions.

**Check with AI** is available on a saved answer without feedback. When the service is available, the panel can display a summary, a suggested edit with its reason, and a follow-up exercise. A failed request leaves the response in history.

### When a sentence counts as independent use

For a card with a learning record, the evaluator must identify a successful target that belongs to the exercise. The submitted sentence must contain that target text. The app credits a submission only once. A definition can receive feedback but cannot supply this contextual-use credit.

> **Example.** Explaining that “tacit” means unspoken demonstrates understanding. Writing “The chair took our silence as tacit approval” shows how the adjective works with a noun. These are different learning tasks.

## 12. Writing and revision history

Every day includes an argument prompt. The guide recommends **250 to 350 words**, a clear position and an answer to an objection. The word counter helps the learner pace the draft. A shorter nonempty response can still be submitted.

### The writing desk

- **Draft.** Edits are saved under the exercise and day. The editor shows a running word count and notebook status. Export downloads the current text.
- **Submit.** Each submission creates a dated revision containing the prompt, the learner’s text and suggested targets. The editor stays available for further changes.
- **Compare revisions.** Expand a revision to see it beside the previous submission. The two texts are shown in full. **Use as draft** brings an earlier version back, asking before replacing different text.
- **Request feedback.** A saved revision can be evaluated separately. The original response remains available alongside the result.

> **Day 1.** The learner considers whether an accurate statement can still deceive, using a public apology. A second draft might sharpen the distinction between factual accuracy and deliberate omission.

## 13. Literary expression and refinement

These two writing tracks share the draft editor, word counter, plain-text export, revision history and optional feedback. Each has its own daily prompt and its own saved work. Each can be made a required activity.

### Literary expression

The creative track asks the learner to make a choice about voice, scene, imagery or implication. In the first exercise, an apology quietly transfers blame to the listener. The reader should be able to infer that shift from the language.

**A possible first line** is “I’m sorry you had to hear it from someone who takes these things so literally.” The apology and the implied accusation coexist. A second version could leave the accusation even less explicit.

When requested, the literary rubric considers imagery, originality, emotional precision, rhythm, concrete detail, subtext, dialogue, sentence variety, overwriting and clichés.

### Sentence refinement

The editor supplies an existing sentence. The task is to preserve its meaning while improving the phrasing. Day 1 begins with “His explanation did not really explain what had happened.”

| Revision | What changes |
| --- | --- |
| “His account left the events unclear.” | Removes the repetition and retains uncertainty. |
| “After he spoke, we still didn’t know what had happened.” | Introduces the listeners’ point of view and a more conversational rhythm. |
| “He lied.” | Adds an unsupported claim about intention. A shorter sentence can be less faithful. |

> These revisions illustrate the exercise. The site accepts multiple solutions. The feedback prompt prioritises meaning, concision, cadence and precision.

## 14. Speaking practice

Speaking offers a visible topic for each day. The first asks the learner to defend the value of changing their mind in public. The session can be practised aloud, recorded or completed with written notes.

### Three independent controls

- **Timer.** Start with 15 seconds of preparation followed by 60 seconds of speaking. Pause, resume or restart. At zero the display reads “Time’s up”.
- **Recorder.** Start and stop a take separately. The countdown does not start recording automatically or save a submission when it ends.
- **Transcript.** Type, paste or dictate a response. Edit it, check the word count and use Submit to add it to history. A later take can be saved as a revision.

> A microphone is optional. Submitting the transcript or practice notes completes the daily speaking activity. Text feedback can address the argument, vocabulary and clarity. It cannot tell how the voice sounded.

## 15. Recording, playback and dictation

Speaking, Impromptu, Elocution and Debate share the same recording controls. A recording belongs to a day and activity. It can be revisited in that activity or through the combined lists in Settings and Backup / restore.

| Control or state | Behaviour |
| --- | --- |
| Record | Requests microphone access. The browser selects a supported WebM, MP4 or Ogg audio format. |
| Pause / Resume | Suspends and continues the same take, independently of the speaking timer. |
| Stop & save | Stores the audio on the current device. Empty takes and takes over 10 MB are rejected. |
| Play | Opens audio controls. An uploaded recording can be fetched if its local file is absent. |
| Download | Saves an independent copy in the original recording format. |
| Upload | Available for signed-in users with a local recording. A successful upload changes its label to Uploaded. |
| Delete | Asks for confirmation before removing the recording and its uploaded copy where applicable. |

### Dictation follows a different path

**Dictate transcript** uses browser speech recognition with the selected English preference. Final recognition results are appended to the editable text. Stop dictation when finished and correct any recognition errors before submitting.

Dictation depends on browser support and may send speech to the browser provider. Recording stores a take for playback. A recording does not automatically produce a transcript. Where microphone access, dictation or a supported format is missing, manual text entry remains available.

> **Back up audio separately.** The full notebook export contains recording references. Download the files themselves before changing browsers, moving devices or clearing storage.

## 16. Impromptu and elocution

These activities use the same recording, transcript and revision tools as Speaking. They separate the challenge of thinking quickly from the challenge of delivering a prepared line.

### Impromptu

The opening panel hides the question. **Reveal topic & start** shows the topic and starts the preparation countdown in one action. The learner gets 15 seconds to prepare and 60 seconds to respond. They can restart the timer for another attempt.

The prompt is fixed for the chosen day. Returning to a day with a saved draft reopens the exercise. The site preserves the draft rather than hiding a topic the learner has already begun answering. The optional evaluation considers responsiveness, argument, precision, fillers and clarity.

### Elocution

Each reading marks words for emphasis with stars and pause points with vertical bars. **Model reading** sends the words to a device voice after removing those marks. The learner can listen, record a take and compare the consonants, emphasis and pauses by ear.

For example, the Day 1 line places the emphasis on **facts** and **story**. Try a brief pause after “sound”, then record a second reading with a longer pause. Decide which makes the contrast easier to follow.

> Device voices vary. The model reading does not guarantee the marked stress pattern. Evaluation can suggest how to practise the text, while the learner judges the recorded delivery.

## 17. Debate and suggested vocabulary

### A debate built around the daily question

**Debate** uses the selected day’s Writing prompt as its motion. Changing days changes the motion and history. The learner can draft an argument, dictate it, or record a take for private playback.

1. **Send argument** saves the text and requests an opposing position and a probing question. Earlier exchanges provide context within the request limit.
2. **Continue the exchange** by responding in the editor. Saved turns appear in chronological order, with available opponent replies, scores, weaknesses and an exercise.
3. **Submit closing argument** requests an evaluation of the exchange, including reasoning, responsiveness, unsupported assumptions, fallacies, vocabulary and persuasion.
4. **Retry evaluation** is available on a saved turn if the request fails. An online account and configured AI are required for the opponent’s response.

### A practice exchange

For the motion about misleading apologies, a learner might argue that a speaker can tell the truth while omitting the event that matters most. A useful challenge would be, “How could a listener distinguish a deliberate omission from an honest choice to keep the apology short?” The closing response could offer a test based on whether the missing fact changes who appears responsible. This example illustrates a possible exchange.

### How the other production tasks suggest language

The six regular production editors can suggest up to four targets drawn from vocabulary, idioms, collocations and expressions that already have learning records. The selection favours items with recent failures, reviews due, Difficult flags and some overlap with the topic. Previously credited uses lower an item’s priority.

For a target to receive use credit, it must appear in the submission, belong to the suggested set and be returned as successful in the evaluation. A draft can be submitted without using every suggestion.

> **Use only where natural.** The vocabulary suggestions are optional. Debate follows its own turn-based format and does not add a seventh compulsory daily step.

## 18. Optional AI feedback

The main exercises work without a model connection. For evaluation, the learner must sign in and the host must configure the model, server credentials and a positive daily allowance. Settings shows whether evaluation is configured or unavailable.

| Submitted work | What the evaluator is asked to examine |
| --- | --- |
| Card response | Meaning, register, word partners, accuracy and context. |
| Argument writing | Vocabulary, grammar, sentence variety, logic, cohesion, register and rhetorical effect. |
| Speech transcript | Precision, clarity, repetition, fillers, concision and structure. |
| Literary work | Imagery, voice, detail, rhythm, subtext and originality. |
| Refinement | Preservation of meaning, economy, cadence and precision. |
| Impromptu / Elocution | Relevance and clarity, or textual advice on stress and pauses. |
| Debate | An opposing response during rounds and an assessment of the closing argument. |
| Personal entry | A proposed definition and example for the learner to check. |

### What comes back

The full submission view can show a summary, scores out of ten by criterion, strengths, weaknesses, original wording paired with suggestions and reasons, and a next exercise. It records the model and rubric. Card feedback uses a shorter display. Personal suggestions remain editable.

### Request limits and recovery

The feedback route takes text, prompt, activity and target words. It sends no audio file. It accepts up to 14,000 characters of learner text, a 1,800-character prompt and five targets, within a 64 KiB request. The provider call has a 28-second timeout. Attempted calls consume quota once admitted, even if the provider subsequently fails.

> Review suggestions before adopting them. The original submission survives a failed request. The site leaves the decision to retry with the learner.

## 19. Today’s Quiz

Choose **Core** or **Extended** before starting. Each session draws every assigned item in its selected collections once. The order is shuffled. Misses can bring the same item back more than once.

| Pool | Included material | Questions |
| --- | --- | --- |
| Core | Vocabulary, ten idioms and five pronunciation items. | 31 or 32 |
| Extended | Core plus ten collocations, three precision sets and five expressions. | 49 or 50 |

### During a session

The screen displays the category, attempt number, prompt, cleared count, remaining queue, total attempts, first-attempt accuracy and misses. Select an option or type the answer. Feedback gives a cue and reveals the intended answer after a miss.

A correct answer removes the item. A miss moves it to the back of the queue. **Continue** moves past feedback. The notebook keeps the questions, attempts and queue so the learner can leave and resume. Core and Extended have separate histories.

### When the queue is empty

The completion panel shows missed answers with counts, the next scheduled review where available, and options to return or retake. Either daily mode satisfies the quiz requirement. Session history records the start date, first-attempt result and completion state.

> **Worked example.** On a 32-question day, getting 28 right initially and all four retries right gives 36 attempts, 88% first-attempt accuracy after rounding, and zero pending. The quiz is complete. Long-term mastery still needs later evidence.

## 20. Question types and marking

The generator uses the collection, question position, available alternatives and session type to choose a prompt. A particular quiz may show only some of these formats.

| Format | What appears | What the learner does |
| --- | --- | --- |
| Term from meaning | A definition and alternatives. | Select the matching term. |
| Meaning from term | A word or expression. | Select the intended definition. |
| Related or contrasting sense | A related word or an available opposite, with context. | Distinguish the target from plausible neighbours. |
| Sentence completion | An example with the target removed. | Choose the item that completes it. |
| Typed gap | A missing adjective in a pair or a missing idiom word. | Supply the omitted word. |
| Exact recall | A definition and word lengths, or a cue with the start of an expression. | Enter the full course entry. |
| Word choice | A situation and four related options. | Choose the best fit. |
| Pronunciation | Stress position, IPA, sound or spelling prompt. | Select a syllable or reading, identify a word, or spell it. |

### Scoring details

The marker ignores case, repeated spaces, curly versus straight apostrophes and some ending punctuation. It accepts a limited set of British and American spelling variants. A different valid paraphrase can still miss an exact-answer question. Open-ended explanations belong in card practice.

Review, weakness and assessment sessions favour typed recall. Precision stays multiple choice. Pronunciation in these sessions asks for spelling from IPA. A repeated multiple-choice question can move the options to reduce reliance on their screen positions.

> A typed gap and an exact recall are recorded as different question types. Only the full typed recall mode earns delayed production credit.

## 21. How memory develops

A study check, a cleared quiz question and long-term mastery answer different questions. **Mark learned** records that the learner studied a card. Clearing a question records the session result. A memory stage describes the evidence accumulated across sessions.

| Stage | What the learner has demonstrated |
| --- | --- |
| Unlearned | No memory record exists. The Unlearned study filter also includes items attempted in a quiz but not yet marked studied. |
| Familiar | A record exists, usually after initial study. Two or more unresolved first-attempt failures also return a card to this stage. |
| Recognised | An eligible correct recognition or typed recall has been recorded, without meeting a higher stage. |
| Retained | At least two successful, separated full typed recalls and no unresolved failures. |
| Mastered | At least three qualifying recalls, no unresolved failures and an independently credited use in context. |

### What qualifies as a later recall

The attempt must be the first for that item in the session. It must occur on a different calendar date in the chosen time zone and at least 20 hours after the relevant earlier study or attempt. Delayed recall dates are unique. Correcting a miss in the same queue never earns delayed credit.

A first-attempt miss removes one stored delayed success if available and brings the next review within a day. Another miss on a retry increases the miss count without a second scheduling change. The next eligible independent success clears the recent failure count.

> **Local practice limit.** A learner can build retention and finish the programme offline. New contextual-use credit requires a successful evaluation. Some item types do not naturally provide a full typed recall, so the highest stage is not attainable through every question format.

## 22. Daily review and the Weakness bank

The app offers two routes back to material after the original lesson. One follows the calendar of due dates. The other follows the learner’s difficulty and miss history.

### Daily review

A newly studied card normally becomes due 24 hours later. A per-item scheduling library, **ts-fsrs**, uses the previous card state to plan subsequent intervals. A separated successful answer is graded Good. A first-attempt miss is graded Again. Immediate retries do not reschedule the card.

The review page places the oldest due dates first, with recent failure counts breaking ties. The learner can work through one batch and start another. A started review keeps its own queue. Due items from previous days remain available after day 60.

### Weakness bank

- **Inclusion.** Both a manual Difficult flag and a recorded miss can bring an item into the bank. Clearing a flag need not remove an item with a miss history.
- **Priority.** Items with more total misses appear first. Recent unresolved failures break ties.
- **Evidence.** Expand a row for its meaning, stage, an available example, and dated incorrect answers. The page prompts the learner to recall the phrase and use it in a fresh sentence.
- **Feedback follow-up.** Where saved evaluations report weaknesses, the bank also lists those observations and exercises.

### Which list should I open?

| Situation | Useful next action |
| --- | --- |
| I flagged a new idiom before trying a quiz. | Open the Weakness bank to practise it immediately. |
| I answered correctly last week and the review date has arrived. | Open Daily review, even if the card has never been missed. |
| I corrected an answer during the quiz. | See the earlier miss in the Weakness bank. Allow time to pass before testing long-term recall. |

> **Choose a manageable batch.** Settings offers 5, 10, 15, 20, 30, 50 or 100 items. The default is 15. This caps one review or weakness session and leaves the rest available for later.

## 23. Personal lexicon

The personal collection is for language encountered outside the published course. An entry can come from a book, conversation, meeting or draft. It has its own identifier and review schedule.

### Adding and finding entries

- **Required details.** Enter a term and meaning. Choose Vocabulary, Idiom, Collocation or Expression. The default category is Vocabulary.
- **Optional detail.** Record context, an example, source, tags, pronunciation and notes. The source can help the learner find the passage again.
- **Suggestions.** With AI available, a term and context can produce a proposed meaning and example. Already filled fields are preserved. The learner can correct suggestions before saving.
- **Retrieval.** Search across the stored entry, listen to the term, inspect its date and stage, or edit and save changes. Saving a new entry schedules it for review.

### Ownership and removal

The collection exports to JSON. Deleting an entry asks for confirmation and removes its review record and flags. If an open session still has it pending, the app asks the learner to finish that session first.

> Personal entries participate in review without changing the fixed daily question pools, the 1,000-word course vocabulary or the 60-day completion requirements.

## 24. Assessments and benchmarks

Eleven checkpoints combine recall with original writing and speaking. Select a listed day in **Assessments** or follow its benchmark row from **Progress & report**.

| Checkpoint | Programme days | Recall source |
| --- | --- | --- |
| Initial benchmark | 1 | Samples the whole course to establish a baseline. |
| Cumulative | 7, 14, 21, 28 | Samples assignments from earlier days. |
| Midpoint | 30 | Samples material assigned before day 30. |
| Cumulative | 35, 42, 49, 56 | Continues drawing from earlier assignments. |
| Final assessment | 60 | Samples days 1 through 59. |

### Completing a checkpoint

1. **Recall.** Start a sample of up to three items from each of six collections. The current course supplies 18 questions. The quiz keeps the session once started.
2. **Writing.** Submit the selected day’s argument. An existing writing submission for that day already satisfies this part.
3. **Speaking.** Submit the selected day’s transcript or notes. A saved audio file alone leaves this part outstanding.

The report uses the first completed recall sample for the benchmark. Later attempts can support further practice without replacing that reference. A check mark appears once all three parts are in place.

> A benchmark is a separate progress measure. The ordinary daily quiz still needs to be completed, and a learner can complete a programme day without sitting its assessment.

## 25. Progress and the programme report

**Progress & report** brings activity, retrieval and original work together. The headline shows completed days, overall percentage, the current and best streaks, Writing and Speaking submission counts, completed Core quiz sessions and reviews due.

### Reading the six collection panels

Each card shows studied items against the collection size, a progress bar, retained items, mastered items and items with credited independent use. A mastered item also appears in the retained total. These figures overlap and should not be added together.

### History and next actions

- **First attempts.** Expand one of nine curriculum periods, starting at days 1, 8, 15 and so on through day 57. The final period covers four days. Each row shows the session type, day, result and completion state.
- **Weekly accuracy.** Correct first attempts are divided by all first attempts for that period. A large session carries proportionately more weight than a small one. Retries are excluded.
- **Benchmarks.** Select a milestone to see or finish missing recall, writing or speaking work.
- **After day 60.** Reopen due reviews or difficult items. The report suggests small review batches, written reuse and a fresh one-minute recording each week.

> **Export report** saves a JSON snapshot with counts, session history, weekly summaries, weaknesses, samples, benchmarks, trends and the maintenance plan. Use a full backup for restoration.

## 26. Language and feedback analytics

The report uses the text actually saved in the notebook. It can show useful patterns even when AI is disabled. A transcript edited before submission reflects the edits as well as the original speech.

| Measure | How the report calculates it |
| --- | --- |
| Expression history | Lists submissions by day and activity, with word count and available evaluation scores. Revisions appear as additional submissions. |
| Variety | For responses of at least 50 words, counts distinct words among the first 50 after lowercasing. |
| Fillers | For Speaking and Impromptu transcripts of at least 50 words, counts “um”, “uh” and “erm”, scaled to 100 words. |
| Sentence range | For text with at least three detected sentences, displays the shortest and longest sentence lengths. |
| Repeated words | In samples of at least 50 words, lists up to five words of five or more letters occurring at least three times. |
| Repeated phrases | In eligible samples, lists up to five sequences of three words occurring at least twice. |
| Feedback trends | For evaluated Writing and Speaking work of at least 50 words, shows a mean criterion score out of ten and suggested edits per 100 words. |

### Interpreting a change

Repetition and rhythm cover Writing, Speaking, Literary expression and Impromptu. The counts use simple text rules. An intentional refrain can appear as repetition, and punctuation can affect sentence boundaries. Listen again before treating a filler count as a delivery problem.

Feedback trends include model and rubric labels. Compare similar tasks evaluated under the same conditions. A revision with fewer suggested edits may be clearer, or the subject may simply be easier.

> **Example.** A transcript with four recorded fillers in 200 words shows two fillers per 100. Removing the fillers from the transcript changes the reported value without changing the original audio.

## 27. Settings and the daily routine

Settings combines the account state, practice preferences, saved recordings, backup shortcut and programme reset. A fresh notebook starts with the device time zone, a British English preference, normal playback speed and 15 items per review.

### Personal controls

| Setting | What changes |
| --- | --- |
| Time zone | Select UTC or a supported zone. The date, activity days and recall separation use this preference. |
| Review size | Change the maximum cards selected for a new review or weakness session. |
| Pronunciation | Request a British or American English voice and prefer available regional IPA. |
| Playback speed | Adjust the requested reading rate in steps of 0.1 from 0.5 through 1.5. |
| Require extra activities | Add individual activities to the conditions for finishing each day. |

The seven optional requirements are Collocations, Lexical precision, Articulate expressions, Literary expression, Sentence refinement, Impromptu and Elocution. Debate, personal entries, separate assessments and Daily review remain outside this checklist.

> **Changing the routine.** If a learner adds Collocations after completing ten days, any of those days missing its ten collocations can become incomplete. Removing that requirement restores the simpler calculation. Both changes preserve existing study records.

## 28. Offline use and responsive design

### Opening the site

The production site needs one successful online visit to download the application, course, credits and bundled assets. A service worker stores the public files for later visits. When an update is ready the site asks the learner to close every VERBALÉ tab and reopen. The notebook has separate storage.

The app reports a failed course load and offers Retry. It can also warn when offline caching is unavailable. Cloud sign-in, synchronisation, remote-only recordings and AI responses need connectivity. Device voice and dictation support may differ offline.

### Moving between devices and screen sizes

- **Desktop.** A fixed navigation rail sits beside the content. Long menus scroll. The overview groups task cards in two columns.
- **Tablet and phone.** At widths up to 1,120 CSS pixels, the sidebar opens from Menu. A backdrop or Escape closes it. Narrow layouts stack content and arrange the day grid in five columns.
- **Navigation.** A link such as **#idiom/7** identifies the Idioms screen and day. Browser history can return to prior views. The logo returns to the current overview.
- **Keyboard and status cues.** The interface includes a skip link, visible focus treatment, labelled inputs, selected-state markers, progress text, status messages and error alerts.

> A local notebook belongs to one browser profile and site address. Another browser, another port or the public site can open a different notebook on the same computer. Export before moving.

## 29. Sign-in, saving and synchronisation

### Guest and connected notebooks

A guest can start immediately. The app saves a versioned notebook in IndexedDB, a browser database. With Supabase configured, Settings offers an email sign-in link. Guest work remains separate until the signed-in learner chooses **Import guest work** in Backup / restore.

A signed-in account has its own local copy and a cloud notebook. The header can show Saving, Saved locally, Offline, Syncing, Synced or a retry state. A local save confirms browser storage. A successful cloud sync confirms that the connected account has caught up.

### Keeping copies aligned

Edits queue local writes. For a connected user the app normally attempts sync shortly after editing, checks at roughly 30-second intervals and checks again on focus or reconnection. **Sync now** is available in account settings.

The server compares notebook revisions before accepting a write. If the cloud copy has advanced while local changes are waiting, the interface offers three choices.

| Choice | Result |
| --- | --- |
| Merge | Combines compatible histories, preserving divergent drafts for inspection. |
| Keep this device | Chooses local work as the version to publish against the newer revision. |
| Keep cloud version | Adopts the newer server copy as the active notebook. |

Both sides are saved as recovery copies before conflict resolution. In a separate multi-tab safeguard, a stale tab can receive a local save warning. Reload and inspect the previous local copy before continuing.

> Signing out leaves account-specific data in browser storage. Use a private profile for sensitive submissions. A cloud notebook still benefits from independent backups.

## 30. Exports, restore and recovery

| Export | Contents | Restore use |
| --- | --- | --- |
| Full backup | Version 2 learning records, quiz attempts, drafts, work, feedback, settings, personal entries, Quotebook data and audio references. | Accepted by the restore tool. |
| Quotebook | Personal entries, bookmarks, collections, notes, preferences and history. | Merge or replace the Quotebook alone. |
| Writing & speech | Saved submissions and drafts in a history JSON file. | Reference copy. |
| Lexicon | Personal entries in JSON. | Reference copy. |
| Export report | Derived progress and analysis in JSON. | Reference copy. |
| Draft export | Current editor text or a recovered draft as a text file. | Reuse the text manually. |
| Recording download | One audio file in its recording format. | Keep separately for playback. |

### Restoring a notebook

1. **Export first.** Keep the current notebook and download any important recordings. The backup page shows the last full export time.
2. **Select a source.** Choose a JSON file, a previous local or remote copy, or a guest notebook when signed in. Malformed or incompatible files are rejected.
3. **Read the preview.** Check the start date and counts of memory items, submissions, drafts, sessions and personal entries. Cancel if the copy is wrong.
4. **Choose Merge or Replace.** Merge keeps current preferences and favours local notes and personal entries on conflict. It can preserve two diverging quiz histories and expose conflicting drafts for download. Replace requires typing REPLACE.
5. **Verify the result.** Open the relevant day, check drafts and quiz progress, and inspect recordings. A previous local snapshot is available after applying a backup.

> Recovery copies are limited and can be overwritten by later operations. Full exports contain readable private text. Store them securely and keep audio downloads alongside them.

## 31. Privacy, reset and account deletion

The website separates public learning material from private notebook records. A learner can study without providing an email address. Connected features involve additional data transfers.

| Action | Where the information goes |
| --- | --- |
| Read a lesson | The browser loads the shared course. The course file contains no learner notebook. |
| Save guest work | Text, progress and media stay in browser storage unless exported or transferred. |
| Sync an account | A versioned notebook is sent to the configured Supabase project. Ownership policies restrict access. |
| Upload audio | A file is written to a private recordings bucket under the account’s identifier. |
| Dictate | The browser’s recognition service may process speech off the device. |
| Request AI feedback | The server processes the prompt, text and targets with the model provider. Audio files are excluded. |

### Resetting the programme

Settings offers **Export first**. Typing RESET then clears course progress, flags, submissions, drafts and quiz history. It preserves settings, the Quotebook, personal entries and their memory records, plus recording references. The app saves a recovery copy and returns to Day 1.

### Deleting a connected account

The permanent account action requires typing DELETE. The server verifies authentication and requires a sign-in within the previous five minutes. Uploaded recordings must be removed first. The service signs out after successful deletion. Manage local browser copies and downloaded files separately.

> Reset, sign-out and account deletion have different effects. Back up anything worth keeping before a destructive change. No managed backup retention window has been verified for a live project.

## 32. A complete first-day walkthrough

A new learner can use the following sequence to explore all six required steps. The suggested order follows the menu. The application accepts the steps in any order.

| Step | Try this on Day 1 | Evidence to look for |
| --- | --- | --- |
| 01 Vocabulary | Open “perspicacious”, add a note and work through 17 cards. | The study counter reaches 17 of 17. |
| 02 Writing | Take a position on accuracy and deception. Submit a draft, then revise one paragraph. | Both versions appear in history. |
| 03 Speaking | Defend changing your mind in public. Record a take if desired, then submit notes or a transcript. | The speaking card gains a check mark. |
| 04 Pronunciation | Listen to “anathema”, identify the second syllable and study the other four readings. | Five pronunciation cards are marked learned. |
| 05 Idioms | Consider why a job might be a “poisoned chalice”. Study all ten idioms. | The Idioms step is complete. |
| 06 Today’s Quiz | Choose Core for 32 questions or Extended for 50. Correct any misses when they return. | The pending queue reaches zero. |

### What to do next

On the default routine, the six checks make Day 1 complete and move the programme to Day 2. One full day represents about 1.67% of required activities, displayed as 2%. The Day 1 assessment is an additional baseline. Complete its 18-question sample to accompany the writing and speaking already submitted.

When the original cards become due, use Daily review. Revisit a missed expression in the Weakness bank and write a new sentence. Export a backup after meaningful work, especially before switching devices.

> The website supports a second path for a busy day. Submit one short exercise, finish part of a quiz, then leave. Return to the saved work and unfinished queue without losing a programme day.

## 33. Implementation and verification

This inventory describes the Next.js application with The Quotebook. The repository also contains an older Vite implementation and earlier data generators. The running application and released course determine the features documented here.

### Where to verify a feature

| Area | Repository reference |
| --- | --- |
| Navigation, task cards and calendar | [Notebook](app/Notebook.tsx) and [responsive styles](app/style.css) |
| Study, quiz, reviews and personal entries | [Practice](app/Practice.tsx) and [learning rules](lib/model.ts) |
| Drafts, recording, debate and feedback display | [Studio](app/Studio.tsx) |
| Settings, exports and analytics | [Management screens](app/Manage.tsx) and [analysis](lib/analysis.ts) |
| Quotations and history | [Quotebook](app/Quotebook.tsx), [rotation](lib/quotes.ts) and [version history](supabase/migrations/002_quotebook.sql) |
| Local saves, sync and recovery | [Notebook state](app/useNotebook.ts) and [storage](lib/storage.ts) |
| Cloud roles and recording access | [Database migration](supabase/migrations/001_verbale.sql) |
| Optional server features | [Feedback](app/api/feedback/route.ts) and [account deletion](app/api/account/route.ts) |
| Curriculum and attribution | [Course guide](CURRICULUM.md) and [content sources](CONTENT_SOURCES.md) |
| Verification and operations | [Testing](TESTING.md), [deployment](DEPLOYMENT.md) and [recovery](BACKUP_AND_RECOVERY.md) |

### Evidence and limits

The course validator checks counts, stable day assignments, selected pronunciation fields, example coverage and consistency with the word CSV. The application tests cover quiz queues, saved work, progress, database ownership and feedback failure handling. Browser tests cover desktop and mobile layouts, navigation, offline drafts, backup rejection and simulated recording.

The illustrations in the PDF show a clean guest notebook. Production cloud access, live provider answers, actual microphone performance on each device and a full accessibility audit fall outside these checks. Generated scores and course levels are learning aids.

> **For maintainers.** Recheck this report when changing completion rules, question formats, exports or service requirements. A change to one of these can affect several screens.

## 34. The Quotebook

A literary epigraph appears on Overview. The Quotebook opens from the sidebar even after Day 60. Reading, saving, editing and browsing leave programme completion, quizzes, memory and streaks unchanged.

### Finding something to read

- **Today** shows the same quotation all day. Daily genres apply from the next local midnight. With nothing checked, all 20 genres are eligible. Each has 50 selections. Rotation favours unseen entries, then those shown longest ago.
- **Explore** searches the 1,000 excerpts, their sources, authors, genres and your notes. Combine filters with bookmark status. Open a source to check the edition. Some selections include a short reading note.
- **Serendipity** opens a separate random selection. Close it to return to the same results and daily card.
- **Archive** records dates when the daily card opened. Changing programme days has no effect.

### Making a collection

Use **Save** for a bookmark or expand the reflection panel to write a note and add the quotation to one or more named collections. Find bookmarks in **Saved**. Rename or remove shelves in **My Collections**. Deleting a shelf leaves its quotations, bookmarks and reflections intact.

In **Personal Quotes**, enter a passage, speaker, source and genre. Personal quotations are labelled separately and can be edited. **Copy** includes the attribution.

### Saving and restoring

**Export Quotebook** produces readable JSON for import through Backup / restore. Full notebook exports include it too. A legacy backup without a Quotebook preserves the current one. Merges use the latest timestamp per edited field or membership and keep this device’s choice for a shared date.

Connected accounts can check server history after the database migration. Up to 60 changed versions are retained per account in the main database. Restoring one replaces only the Quotebook. Guests should export regularly. Live recovery has yet to be verified.
