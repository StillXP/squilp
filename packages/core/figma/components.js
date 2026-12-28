// Writes figma/dist/<Script>.js, one Plugin API script per component page of
// the Figma library, which an agent runs unchanged through the official Figma
// MCP (decision records 0046, 0072 and 0073). Each script builds or updates its
// page from the component metadata, the icon map and the value lists in
// @squilp/core, and binds every value to the variables and text styles the
// token sync made. Run them in this order: Grid, Text, Heading, Icons, Icon,
// Stack, Button. Icons builds the glyph sets Icon and Button swap between, and
// Stack's sample content uses Text, Heading and Icon.
import console from 'node:console';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';
import { buildIcons } from '../icons/build.js';

const DOCS = 'https://squilp.vercel.app/components/';

// How each code prop reaches Figma, for the Props table (0029, 0073). property
// names the Figma component property, whose type and default the script reads
// from the component set; a row without one gives figmaType itself. status is
// Aligned, Differs or Code only. The test checks these against the metadata, so
// a new prop needs a row here.
export const figmaProps = {
  Text: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'Same name. Figma holds text only; code can also nest a Text.' },
    variant: { figma: 'variant', property: 'variant', status: 'Aligned', notes: 'Same names, values and default.' },
    color: { figma: '(fill variable)', figmaType: 'Fill of the children layer', status: 'Differs', notes: 'Not a property: set the fill of the children layer to color/text/<role>.' },
    as: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: whether the text is a paragraph or a span changes nothing you can see.' },
  },
  Heading: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'Same name. Figma holds text only.' },
    level: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'The level sets the page outline, not the look. Note it in the handoff.' },
    size: { figma: 'size', property: 'size', status: 'Differs', notes: 'Code takes the size from level when size is left out: 1 xl, 2 lg, 3 md, 4 sm, 5 and 6 xs. Figma has no level, so pick that size.' },
  },
  Icon: {
    name: { figma: 'name', property: 'name', status: 'Differs', notes: 'Code takes an icon name; Figma swaps in the Icons/<name> component.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default.' },
    filled: { figma: 'filled', figmaType: 'VARIANT: false, true · false, on the nested icon', status: 'Differs', notes: 'Same values. It sits on the nested Icons/<name> instance, under the icon in the properties panel.' },
    color: { figma: '(fill variable)', figmaType: 'Fill of the glyph layer', status: 'Differs', notes: 'Not a property: set the fill of the glyph layer to color/text/<role>. Figma has no current: match the text beside it.' },
    label: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Screen reader text, nothing visual. Note the label in the handoff when the icon carries meaning.' },
  },
  Stack: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'A slot: put any instances in it.' },
    direction: { figma: 'direction', property: 'direction', status: 'Aligned', notes: 'Same names, values and default.' },
    gap: { figma: 'gap', property: 'gap', status: 'Differs', notes: 'Figma adds none for no gap, which code expresses by leaving gap out.' },
    align: { figma: '(slot auto layout)', figmaType: 'Alignment of the children slot', status: 'Differs', notes: 'Not a property, to keep the set at 11 variants: it resets when direction or gap changes. Code’s default is stretch: set the children to fill.' },
    justify: { figma: '(slot auto layout)', figmaType: 'Alignment of the children slot', status: 'Differs', notes: 'Not a property, for the same reason. between is Figma’s space between.' },
    wrap: { figma: '(slot auto layout)', figmaType: 'Wrap setting of the children slot', status: 'Differs', notes: 'Not a property, for the same reason.' },
  },
  Grid: {
    children: { figma: '(frame children)', figmaType: 'A frame’s children', status: 'Aligned', notes: 'Put one cell in each place, in reading order.' },
    columns: { figma: '(layout grid style)', figmaType: 'Layout grid style', status: 'Differs', notes: 'No component: Figma cannot follow a frame’s own width. Use layout/compact, layout/medium or layout/expanded, or a custom grid for a count of your own.' },
    gap: { figma: '(auto layout gap)', figmaType: 'Row and column gap', status: 'Differs', notes: 'Bind the row gap to space/stack/<gap> and the column gap to space/inline/<gap>. Without a gap, use the layout grid’s gutter variable.' },
  },
  Button: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'Same name. The visible text, which is also the name.' },
    variant: { figma: 'variant', property: 'variant', status: 'Aligned', notes: 'Same names, values and default.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default.' },
    iconStart: { figma: 'iconStart', property: 'iconStart', status: 'Differs', notes: 'Code takes an icon name; Figma swaps in an Icons/<name> component, shown when the Figma-only showIconStart is on.' },
    iconEnd: { figma: 'iconEnd', property: 'iconEnd', status: 'Differs', notes: 'As iconStart, shown when showIconEnd is on.' },
    loading: { figma: 'loading', property: 'loading', status: 'Differs', notes: 'Drawn only with state=default. The spinner replaces iconStart and iconEnd is hidden, as in code.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Differs', notes: 'Drawn only with state=default (0031). state, Figma only, draws hover, pressed and focus, which code gets from the pointer and keyboard.' },
    fullWidth: { figma: '(fill container)', figmaType: 'Horizontal sizing of the instance', status: 'Differs', notes: 'Not a property: set the instance’s width to Fill container.' },
    onPress: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior. Prototypes wire hover and press through state.' },
    type: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: what the button does in a form changes nothing you can see.' },
  },
  ButtonGroup: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'A slot: put Buttons and Icon buttons in it, primary last.' },
    align: { figma: 'align', property: 'align', status: 'Aligned', notes: 'Same names, values and default.' },
    label: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Screen reader text, nothing visual. Write it in the handoff when the group has one.' },
  },
  Link: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'Same name. The visible text, which is also the name.' },
    href: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Where the link goes. Write it in the handoff.' },
    variant: { figma: 'variant', property: 'variant', status: 'Aligned', notes: 'Same names, values and default. Code’s inline and subtle take the text style around them; Figma draws body/md.' },
    external: { figma: 'external', property: 'external', status: 'Aligned', notes: 'Same values and default.' },
    onPress: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior. state, Figma only, draws hover and focus, which code gets from the pointer and keyboard.' },
  },
  Card: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'A slot, padded by space/inset/lg: start it with a Heading.' },
    media: { figma: 'media', property: 'media', status: 'Differs', notes: 'A slot shown when the Figma-only showMedia is on. Put an image in it, edge to edge.' },
    href: { figma: 'pressable', property: 'pressable', status: 'Differs', notes: 'pressable=true draws a card you can press: in code, a link with href, or a button with onPress alone. Write href in the handoff.' },
    onPress: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior. state, Figma only, draws hover, pressed and focus on a pressable card.' },
  },
  Popover: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'A slot in the panel: put the content in it, starting with a Heading when it has one.' },
    trigger: { figma: 'trigger', property: 'trigger', status: 'Differs', notes: 'A slot: put one Button or Icon button in it. Code passes the trigger as a prop.' },
    label: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'The dialog\u2019s name for screen readers. Write it in the handoff.' },
    open: { figma: 'open', property: 'open', status: 'Differs', notes: 'Figma draws the popover open or closed. In code, open controls it, and leaving it out lets the trigger open and close it.' },
    defaultOpen: { figma: '(open)', figmaType: 'Use open', status: 'Differs', notes: 'Where an uncontrolled popover starts. Draw it with open.' },
    onOpenChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior. The prototype opens and closes it on a press.' },
  },
  TextField: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. The visible label, which is also the name.' },
    hideLabel: { figma: 'showLabel', property: 'showLabel', status: 'Differs', notes: 'The other way round: showLabel off is hideLabel on.' },
    value: { figma: 'value', property: 'value', status: 'Differs', notes: 'Sample text in the field. Code takes the text from value or keeps its own.' },
    defaultValue: { figma: '(value)', figmaType: 'Use value', status: 'Differs', notes: 'Where an uncontrolled field starts. Draw it with value.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    onBlur: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: a good moment to check what was typed.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
    error: { figma: 'error', property: 'error', status: 'Differs', notes: 'Shown when invalid=true, Figma only. In code, setting error makes the field invalid.' },
    type: { figma: 'showPasswordButton', property: 'showPasswordButton', status: 'Differs', notes: 'Only password looks different: it has Show password. The others change the keyboard. Write the type in the handoff.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default.' },
    iconStart: { figma: 'iconStart', property: 'iconStart', status: 'Differs', notes: 'Shown when showIconStart is on. Code takes an icon name; Figma swaps an Icons/<name> component.' },
    prefix: { figma: 'prefix', property: 'prefix', status: 'Differs', notes: 'Shown when showPrefix is on.' },
    suffix: { figma: 'suffix', property: 'suffix', status: 'Differs', notes: 'Shown when showSuffix is on.' },
    placeholder: { figma: '(value)', figmaType: 'Draw it in value, in color/text/muted', status: 'Differs', notes: 'Not a property. Write it in the handoff.' },
    required: { figma: 'required', property: 'required', status: 'Aligned', notes: 'Same name and default. Shows the asterisk.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Differs', notes: 'Drawn only with state=default and invalid=false. state, Figma only, draws focus.' },
    autoComplete: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Changes nothing you can see. Write it in the handoff for fields about the person.' },
    name: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: the field\u2019s name in a form.' },
  },
  TextArea: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. The visible label, which is also the name.' },
    value: { figma: 'value', property: 'value', status: 'Differs', notes: 'Sample text in the field, on as many lines as it needs. Code takes the text from value or keeps its own.' },
    defaultValue: { figma: '(value)', figmaType: 'Use value', status: 'Differs', notes: 'Where an uncontrolled field starts. Draw it with value.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    onBlur: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: a good moment to check what was written.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
    error: { figma: 'error', property: 'error', status: 'Differs', notes: 'Shown when invalid=true, Figma only. In code, setting error makes the field invalid.' },
    placeholder: { figma: '(value)', figmaType: 'Draw it in value, in color/text/muted', status: 'Differs', notes: 'Not a property. Write it in the handoff.' },
    rows: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'The box is drawn three lines tall when empty and grows with value. Write rows in the handoff when it is not 3.' },
    maxRows: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Write it in the handoff when it is not 8.' },
    maxLength: { figma: 'count', property: 'count', status: 'Differs', notes: 'Shown when showCount is on, as code shows it whenever maxLength is set. Write the count, such as "86 of 500 characters".' },
    required: { figma: 'required', property: 'required', status: 'Aligned', notes: 'Same name and default. Shows the asterisk.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Differs', notes: 'Drawn only with state=default and invalid=false. state, Figma only, draws focus.' },
    name: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: the field\u2019s name in a form.' },
  },
  Combobox: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. The visible label, which is also the name.' },
    options: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'The list is drawn in the prototype only. Write the options in the handoff.' },
    value: { figma: 'value', property: 'value', status: 'Differs', notes: 'The chosen option\u2019s label. Code takes the option\u2019s value.' },
    defaultValue: { figma: '(value)', figmaType: 'Use value', status: 'Differs', notes: 'Where an uncontrolled field starts. Draw it with value.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
    error: { figma: 'error', property: 'error', status: 'Differs', notes: 'Shown when invalid=true, Figma only. In code, setting error makes the field invalid.' },
    placeholder: { figma: '(value)', figmaType: 'Write it in value, in color/text/muted', status: 'Differs', notes: 'Not a property: write it in value and set its color to color/text/muted. Defaults to "Type to search".' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default.' },
    required: { figma: 'required', property: 'required', status: 'Aligned', notes: 'Same name and default. Shows the asterisk.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Differs', notes: 'Drawn only with state=default and invalid=false. state, Figma only, draws focus.' },
    name: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: the field\u2019s name in a form.' },
  },
  DatePicker: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. The visible label, which is also the name.' },
    value: { figma: 'value', property: 'value', status: 'Differs', notes: 'The date as people read it, with its month as a word. Code takes "YYYY-MM-DD".' },
    defaultValue: { figma: '(value)', figmaType: 'Use value', status: 'Differs', notes: 'Where an uncontrolled field starts. Draw it with value.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    onBlur: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: a good moment to check that a required date is there.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Always shown. Figma\u2019s holds the help and the example of how to type a date; code adds the example itself.' },
    error: { figma: 'error', property: 'error', status: 'Differs', notes: 'Shown when invalid=true, Figma only. Code writes its own message for a date it cannot take; error replaces it.' },
    min: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'The first date allowed. The prototype strikes out the days before it.' },
    max: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'The last date allowed.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default.' },
    required: { figma: 'required', property: 'required', status: 'Aligned', notes: 'Same name and default. Shows the asterisk.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Differs', notes: 'Drawn only with state=default and invalid=false. state, Figma only, draws focus.' },
    autoComplete: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'bday when asking people for their own birthday.' },
    locale: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Follows the viewer. Figma draws US English.' },
    name: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: the field\u2019s name in a form.' },
  },
  Checkbox: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. The text beside the box, which is also its name.' },
    hideLabel: { figma: 'showLabel', property: 'showLabel', status: 'Differs', notes: 'The other way round: showLabel off is hideLabel on.' },
    checked: { figma: 'checked', property: 'checked', status: 'Differs', notes: 'Figma\u2019s checked is false, true or mixed. Code\u2019s is a boolean; mixed is indeterminate.' },
    defaultChecked: { figma: '(checked)', figmaType: 'Use checked', status: 'Differs', notes: 'Where an uncontrolled checkbox starts. Draw it with checked.' },
    onCheckedChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    indeterminate: { figma: '(checked=mixed)', figmaType: 'Use checked=mixed', status: 'Differs', notes: 'Drawn as checked=mixed: the dash.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
    error: { figma: 'error', property: 'error', status: 'Differs', notes: 'Shown when invalid=true, Figma only. In code, setting error makes the box red.' },
    required: { figma: 'required', property: 'required', status: 'Aligned', notes: 'Same name and default. Shows the asterisk.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Differs', notes: 'Drawn only with state=default and invalid=false. state, Figma only, draws focus.' },
    name: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: the field\u2019s name in a form.' },
    value: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: what a form sends when it is checked.' },
  },
  RadioGroup: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. The question the group answers.' },
    options: { figma: 'option 1, 2, 3', figmaType: 'Nested Radio instances: label, description, checked', status: 'Differs', notes: 'Each option is a Radio instance; set its label in the layer. showOption3 shows the third. Write more in the handoff.' },
    value: { figma: '(checked option)', figmaType: 'Use checked on an option', status: 'Differs', notes: 'Code takes the chosen option\u2019s value. Check one option.' },
    defaultValue: { figma: '(checked option)', figmaType: 'Use checked on an option', status: 'Differs', notes: 'Where an uncontrolled group starts. Check one option.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
    error: { figma: 'error', property: 'error', status: 'Differs', notes: 'Shown when invalid=true, Figma only. In code, setting error makes the circles red.' },
    direction: { figma: 'direction', property: 'direction', status: 'Aligned', notes: 'Same names, values and default.' },
    required: { figma: 'required', property: 'required', status: 'Aligned', notes: 'Same name and default. Shows the asterisk.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Differs', notes: 'Drawn only with invalid=false. Focus is drawn on an option: state on the Radio.' },
    name: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: the group\u2019s name in a form.' },
  },
  Switch: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. The setting it turns on or off.' },
    checked: { figma: 'checked', property: 'checked', status: 'Aligned', notes: 'Same name and values.' },
    defaultChecked: { figma: '(checked)', figmaType: 'Use checked', status: 'Differs', notes: 'Where an uncontrolled switch starts.' },
    onCheckedChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Aligned', notes: 'Same name. Drawn at the default state.' },
  },
  Slider: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. What the number is.' },
    value: { figma: 'value', property: 'value', status: 'Differs', notes: 'Figma writes the shown value as text, and draws the thumb at 60%; code takes a number.' },
    defaultValue: { figma: '(value)', figmaType: 'Use value', status: 'Differs', notes: 'Where an uncontrolled slider starts; min without it.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    min: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'The lowest value.' },
    max: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'The highest value.' },
    step: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'How far a step moves it.' },
    formatValue: { figma: '(value)', figmaType: 'Write the words in value', status: 'Code only', notes: 'Figma\u2019s value is already words, such as "15 minutes".' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Aligned', notes: 'Same name. Drawn at the default state.' },
    name: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: the field\u2019s name in a form.' },
  },
  SearchField: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. What it searches.' },
    hideLabel: { figma: 'showLabel', property: 'showLabel', status: 'Differs', notes: 'The other way round: showLabel off is hideLabel on.' },
    value: { figma: 'value', property: 'value', status: 'Differs', notes: 'Shown when filled=true, Figma only.' },
    defaultValue: { figma: '(value)', figmaType: 'Use value', status: 'Differs', notes: 'The first text of an uncontrolled field.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    onSearch: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: Enter or the search key.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default.' },
    placeholder: { figma: 'placeholder', property: 'placeholder', status: 'Differs', notes: 'Shown when filled=false, Figma only.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Aligned', notes: 'Same name. Drawn with text.' },
    name: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: the field\u2019s name in a form.' },
  },
  Spinner: {
    label: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'What is loading, for screen readers. Loading by default.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names and values, from size.icon.' },
    color: { figma: '(ring fill)', figmaType: 'Change the ring\u2019s color variable', status: 'Differs', notes: 'Figma draws accent, the default; swap the ring\u2019s fill to another color.text variable.' },
  },
  ProgressBar: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. What is progressing.' },
    value: { figma: 'progress', property: 'progress', status: 'Differs', notes: 'Figma draws quarters, 0 to 100; code takes any value up to max.' },
    max: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'The value when done; 100 by default.' },
    formatValue: { figma: 'shown', property: 'shown', status: 'Differs', notes: 'Figma writes the shown words; code writes them from the value.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
  },
  Badge: {
    children: { figma: 'label', property: 'label', status: 'Differs', notes: 'Figma calls the words label.' },
    tone: { figma: 'tone', property: 'tone', status: 'Aligned', notes: 'Same names and values.' },
    variant: { figma: 'variant', property: 'variant', status: 'Aligned', notes: 'Same names and values.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names and values.' },
    icon: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Figma draws each status tone\u2019s own icon.' },
    showIcon: { figma: 'showIcon', property: 'showIcon', status: 'Aligned', notes: 'Same name; hides the status icon.' },
  },
  Skeleton: {
    shape: { figma: 'shape', property: 'shape', status: 'Aligned', notes: 'Same names and values.' },
    lines: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Figma draws three lines, the last shorter; resize or detach for others.' },
    size: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Figma draws the xl circle, the default.' },
  },
  Alert: {
    children: { figma: 'message', property: 'message', status: 'Differs', notes: 'Figma calls the message message; code takes text or text with a Link.' },
    title: { figma: 'title', property: 'title', status: 'Differs', notes: 'Shown when the Figma-only showTitle is on.' },
    tone: { figma: 'tone', property: 'tone', status: 'Aligned', notes: 'Same names and values.' },
    announce: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Say whether the alert appears after the page loads.' },
    action: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Place a Button or Link under the message in the design.' },
    onDismiss: { figma: 'showDismiss', property: 'showDismiss', status: 'Differs', notes: 'Figma shows the dismiss button; code shows it when onDismiss is given.' },
  },
  Tooltip: {
    children: { figma: 'trigger', figmaType: 'Exposed Icon button instance', status: 'Differs', notes: 'The trigger is an exposed Icon button; swap its icon and label there.' },
    content: { figma: 'content', property: 'content', status: 'Aligned', notes: 'Same name.' },
  },
  Toast: {
    message: { figma: 'message', property: 'message', status: 'Aligned', notes: 'Same name.' },
    tone: { figma: 'tone', property: 'tone', status: 'Aligned', notes: 'Same names and values, as Alert\u2019s.' },
    action: { figma: 'showAction', property: 'showAction', status: 'Differs', notes: 'Shows the exposed action Button; write its label there.' },
  },
  Dialog: {
    title: { figma: 'title', property: 'title', status: 'Aligned', notes: 'Same name.' },
    description: { figma: 'description', property: 'description', status: 'Aligned', notes: 'Same name. Turn off showDescription for none.' },
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'A slot: put the content in it.' },
    actions: { figma: 'actions', property: 'actions', status: 'Aligned', notes: 'A slot: put the Buttons in it, the main one last.' },
    open: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Figma draws it open. The parent owns it in code.' },
    onOpenChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: Close, Escape, the back button and the scrim.' },
    role: { figma: 'role', property: 'role', status: 'Aligned', notes: 'Same names and values.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names and values.' },
  },
  Sheet: {
    title: { figma: 'title', property: 'title', status: 'Aligned', notes: 'Same name.' },
    description: { figma: 'description', property: 'description', status: 'Aligned', notes: 'Same name. Turn off showDescription for none.' },
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'A slot: put the content in it.' },
    actions: { figma: 'actions', property: 'actions', status: 'Aligned', notes: 'A slot: put the Buttons in it, the main one last.' },
    open: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Figma draws it open. The parent owns it in code.' },
    onOpenChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: Close, Escape, the back button and the scrim.' },
    side: { figma: 'side', property: 'side', status: 'Aligned', notes: 'Same names and values. Set the height of start to the screen’s.' },
  },
  Divider: {
    orientation: { figma: 'orientation', property: 'orientation', status: 'Aligned', notes: 'Same names, values and default.' },
    decorative: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Hides it from screen readers on the web. iOS and Android always do.' },
  },
  Avatar: {
    name: { figma: 'initials', property: 'initials', status: 'Differs', notes: 'Figma takes the initials; code takes the name and writes them from it.' },
    src: { figma: '(image fill)', figmaType: 'Add an image fill', status: 'Differs', notes: 'Fill the avatar with the picture; code shows the initials when there is none.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default, from size.control.' },
    shape: { figma: 'shape', property: 'shape', status: 'Aligned', notes: 'Same names, values and default.' },
    decorative: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Hides it from screen readers when the name is written next to it.' },
  },
  Tag: {
    children: { figma: 'label', property: 'label', status: 'Differs', notes: 'Figma calls the words label, as Badge does.' },
    tone: { figma: 'tone', property: 'tone', status: 'Aligned', notes: 'Same names and values as Badge.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names and values.' },
    icon: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Figma draws each status tone\u2019s own icon.' },
    onRemove: { figma: 'showRemove', property: 'showRemove', status: 'Differs', notes: 'Figma shows the remove button; code shows it when onRemove is set. A link tag has none.' },
    href: { figma: 'link', property: 'link', status: 'Differs', notes: 'Figma turns on link for the forward arrow; code makes the tag a link when href is set (0147).' },
    onPress: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'With href, routes in the app; alone, makes the tag a button. Draw it with link.' },
    label: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Names a link tag for screen readers, such as the team and where it goes.' },
  },
  EmptyState: {
    title: { figma: 'title', property: 'title', status: 'Aligned', notes: 'Same name.' },
    description: { figma: 'description', property: 'description', status: 'Aligned', notes: 'Same name. Turn off showDescription for none.' },
    icon: { figma: 'icon', figmaType: 'Exposed Icon instance', status: 'Differs', notes: 'Swap name on the exposed icon; turn off showIcon for none.' },
    action: { figma: 'action', property: 'action', status: 'Aligned', notes: 'A slot: put one Button in it, or empty it.' },
    headingLevel: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'The title\u2019s level in the outline, 2 by default.' },
  },
  Accordion: {
    items: { figma: 'title, content', figmaType: 'One instance per section', status: 'Differs', notes: 'Figma draws one section: stack an instance per item, with its title and its content in the slot.' },
    value: { figma: 'expanded', property: 'expanded', status: 'Differs', notes: 'Figma draws each section open or closed; code takes the open sections\u2019 values.' },
    defaultValue: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'The sections open at first, when the component keeps its own state.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: pressing a title.' },
    headingLevel: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'The titles\u2019 level in the outline on the web, 3 by default.' },
  },
  List: {
    items: { figma: 'title, description, leading, trailing', figmaType: 'One instance per row', status: 'Differs', notes: 'Figma draws one row: stack an instance per item, with Dividers between.' },
    label: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Names the list for screen readers.' },
  },
  Tabs: {
    items: { figma: 'tab 1 to tab 4, content', figmaType: 'Exposed Tab instances and a slot', status: 'Differs', notes: 'Set each exposed tab\u2019s label, selected and disabled; showTab3 and showTab4 show more. The content slot is the selected tab\u2019s panel.' },
    value: { figma: 'selected', figmaType: 'On each Tab', status: 'Differs', notes: 'Figma marks one tab selected; code takes its value.' },
    defaultValue: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'The tab selected at first, when the component keeps its own state.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: pressing a tab, or the arrow keys.' },
    label: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Names the row of tabs for screen readers.' },
    fitted: { figma: 'fitted', property: 'fitted', status: 'Aligned', notes: 'Same name.' },
  },
  Menu: {
    trigger: { figma: '(none)', figmaType: 'Draw it beside', status: 'Differs', notes: 'Figma draws the open menu: place it under a Button or Icon button, as in the prototype.' },
    label: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Names the menu for screen readers.' },
    items: { figma: 'item 1 to item 4', figmaType: 'Exposed Menu item instances', status: 'Differs', notes: 'Set each item\u2019s label, icon, current, danger and disabled; showItem3 and showItem4 show more.' },
    open: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Figma draws it open.' },
    defaultOpen: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Whether it starts open.' },
    onOpenChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: the trigger, choosing an item, Escape or a press outside.' },
  },
  Breadcrumbs: {
    items: { figma: 'step 1 to step 3, current', figmaType: 'Exposed Link instances and a text', status: 'Differs', notes: 'Set each step\u2019s link text and the current page; levels picks how many steps come before it, and showSiblings shows the arrow that siblings adds. Write each href and the siblings in the handoff.' },
    label: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Names the navigation; "Breadcrumbs" when left out.' },
  },
  Pagination: {
    count: { figma: 'page 5', figmaType: 'The last exposed Page', status: 'Differs', notes: 'The last page\u2019s number is the count.' },
    value: { figma: 'current', figmaType: 'On each Page', status: 'Differs', notes: 'Figma marks one page current; code takes its number.' },
    defaultValue: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'The page it starts on, 1 by default.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: choosing a page, Previous or Next.' },
    href: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Makes pages links, such as /results?page=2.' },
    label: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Names the navigation; "Pagination" when left out.' },
  },
  TopAppBar: {
    title: { figma: 'title', property: 'title', status: 'Aligned', notes: 'Same name.' },
    onBack: { figma: 'back', property: 'back', status: 'Differs', notes: 'back=true shows the back button; code shows it when onBack is given.' },
    actions: { figma: 'action 1, action 2', figmaType: 'Exposed Icon buttons with showAction1 and showAction2', status: 'Differs', notes: 'Set each icon; write each label in the handoff.' },
    menu: { figma: 'more', figmaType: 'Icon button with showMore', status: 'Differs', notes: 'Shows More actions; draw its items with a Menu.' },
    headingLevel: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'The title\u2019s heading level on the web, 1 by default.' },
  },
  SideNavigation: {
    items: { figma: 'items', property: 'items', status: 'Differs', notes: 'Figma takes Navigation items in a slot, one per row, with level for the nesting; code nests items. Write each href in the handoff.' },
    value: { figma: 'current', figmaType: 'On each Navigation item', status: 'Differs', notes: 'Figma marks one place current; code takes its key.' },
    header: { figma: 'header', property: 'header', status: 'Differs', notes: 'header=true draws it, with title, description, showImage and the avatar; code takes an object. Set the image as a fill.' },
    label: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Names the navigation; "Main" when left out.' },
  },
  BottomNavigation: {
    items: { figma: 'item 1 to item 5', figmaType: 'Exposed Bottom navigation items; places picks how many', status: 'Differs', notes: 'Set each place\u2019s label and icon; write each href in the handoff.' },
    value: { figma: 'current', figmaType: 'On each Bottom navigation item', status: 'Differs', notes: 'Figma marks one place current; code takes its key.' },
    label: { figma: '(none)', figmaType: 'Write it in the handoff', status: 'Code only', notes: 'Names the tab bar; "Main" when left out.' },
  },
  DataTable: {
    columns: { figma: 'Table header cell', figmaType: 'Instances: text header, sort, align', status: 'Differs', notes: 'Set each header\u2019s text, and sort=off for a column that does not sort.' },
    rows: { figma: 'Table cell', figmaType: 'Instances: text value, align, selected', status: 'Differs', notes: 'Edit each cell\u2019s value; the first column names the rows.' },
    rowKey: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Each row\u2019s ID, from the data.' },
    caption: { figma: 'caption', property: 'caption', status: 'Aligned', notes: 'Same name.' },
    hideCaption: { figma: 'showCaption', property: 'showCaption', status: 'Differs', notes: 'The other way round: showCaption=false is hideCaption.' },
    sort: { figma: 'sort', figmaType: 'On each Table header cell', status: 'Differs', notes: 'Mark one header ascending or descending.' },
    defaultSort: { figma: 'sort', figmaType: 'On each Table header cell', status: 'Differs', notes: 'As sort.' },
    onSortChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: pressing a sortable header.' },
    query: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Draw a Search field above, and only the rows that match.' },
    manual: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'For rows sorted and filtered on a server.' },
    selectable: { figma: 'selectable', property: 'selectable', status: 'Aligned', notes: 'Same name and values.' },
    selected: { figma: 'selected', figmaType: 'On each Table cell, and checked on its Table checkbox', status: 'Differs', notes: 'Mark a selected row\u2019s cells selected=true.' },
    defaultSelected: { figma: 'selected', figmaType: 'On each Table cell', status: 'Differs', notes: 'As selected.' },
    onSelectedChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior: pressing a checkbox.' },
    loading: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Draw a Spinner in place of the rows.' },
    empty: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Draw an Empty state, or "No rows", in place of the rows.' },
    compactLayout: { figma: 'layout', property: 'layout', status: 'Differs', notes: 'layout=stacked draws stack below the medium size class; layout=table draws wider screens, or scroll.' },
  },
  Select: {
    label: { figma: 'label', property: 'label', status: 'Aligned', notes: 'Same name. The visible label, which is also the name.' },
    options: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'The list is the browser\u2019s or the phone\u2019s. Write the options in the handoff.' },
    value: { figma: 'value', property: 'value', status: 'Differs', notes: 'The chosen option\u2019s label. Code takes the option\u2019s value.' },
    defaultValue: { figma: '(value)', figmaType: 'Use value', status: 'Differs', notes: 'Where an uncontrolled field starts. Draw it with value.' },
    onValueChange: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior.' },
    description: { figma: 'description', property: 'description', status: 'Differs', notes: 'Shown when the Figma-only showDescription is on.' },
    error: { figma: 'error', property: 'error', status: 'Differs', notes: 'Shown when invalid=true, Figma only. In code, setting error makes the field invalid.' },
    placeholder: { figma: '(value)', figmaType: 'Write it in value, in color/text/muted', status: 'Differs', notes: 'Not a property: write it in value and set its color to color/text/muted.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default.' },
    required: { figma: 'required', property: 'required', status: 'Aligned', notes: 'Same name and default. Shows the asterisk.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Differs', notes: 'Drawn only with state=default and invalid=false. state, Figma only, draws focus.' },
    name: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: the field\u2019s name in a form.' },
  },
  IconButton: {
    icon: { figma: 'icon', property: 'icon', status: 'Differs', notes: 'Code takes an icon name; Figma swaps in an Icons/<name> component.' },
    label: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Required in code: the name screen readers read. Write it in the handoff for every instance.' },
    variant: { figma: 'variant', property: 'variant', status: 'Aligned', notes: 'Same names, values and default.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default.' },
    loading: { figma: 'loading', property: 'loading', status: 'Differs', notes: 'Drawn only with state=default. The spinner replaces the icon, as in code.' },
    disabled: { figma: 'disabled', property: 'disabled', status: 'Differs', notes: 'Drawn only with state=default (0031). state, Figma only, draws hover, pressed and focus.' },
    onPress: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Behavior. Prototypes wire hover and press through state.' },
    type: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: what the button does in a form changes nothing you can see.' },
  },
};

// Button's colors per variant, as variable names: the same roles as the CSS
// Module (0076). null is no fill or no border.
const buttonLooks = {
  primary: { background: 'accent', hover: 'accent/hover', pressed: 'accent/pressed', text: 'on-accent', textActive: 'on-accent', border: null },
  secondary: { background: null, hover: 'subtle/hover', pressed: 'subtle/pressed', text: 'default', textActive: 'default', border: 'strong' },
  tertiary: { background: null, hover: 'accent-subtle', pressed: 'accent-subtle/pressed', text: 'accent', textActive: 'on-accent-subtle', border: null },
  danger: { background: 'danger', hover: 'danger/hover', pressed: 'danger/pressed', text: 'on-danger', textActive: 'on-danger', border: null },
  'danger-secondary': { background: null, hover: 'danger-subtle', pressed: 'danger-subtle', text: 'danger', textActive: 'danger', border: 'danger' },
};

// Every Button variant: each state, then disabled and loading, drawn only with
// state=default (0031). The default comes first.
function buttonVariants(variants, sizes) {
  const order = (values, first) => [first, ...values.filter((value) => value !== first)];
  const list = [];
  for (const variant of order(variants.values, variants.default)) {
    const look = buttonLooks[variant];
    for (const size of order(sizes.values, sizes.default)) {
      // Names, text styles and icon sizes are worked out in Figma, to keep the script short.
      const entry = (state, disabled, loading, background, text, border) => ({ variant, size, state, disabled, loading, background, text, border });
      list.push(entry('default', false, false, look.background, look.text, look.border));
      list.push(entry('hover', false, false, look.hover, look.textActive, look.border));
      list.push(entry('pressed', false, false, look.pressed, look.textActive, look.border));
      list.push(entry('focus', false, false, look.background, look.text, look.border));
      list.push(entry('default', true, false, variant === 'tertiary' ? null : 'disabled', 'disabled', look.border && 'disabled'));
      list.push(entry('default', false, true, look.background, look.text, look.border));
    }
  }
  return list;
}

// Every Link variant: each look, external or not, and the web's states (0080).
// The default comes first.
function linkVariants(variants) {
  const list = [];
  for (const variant of [variants.default, ...variants.values.filter((value) => value !== variants.default)]) {
    for (const external of [false, true]) {
      for (const state of ['default', 'hover', 'focus']) {
        list.push({
          variant,
          external,
          state,
          style: variant === 'standalone' ? 'label/md' : 'body/md',
          text: variant === 'subtle' ? (state === 'hover' ? 'default' : 'muted') : 'accent',
          underline: variant !== 'standalone' || state === 'hover',
          thick: state === 'hover',
          icon: external ? 'external' : variant === 'standalone' ? 'next' : null,
        });
      }
    }
  }
  return list;
}

// Every Text area variant: focus, invalid and disabled drawn as Figma-only
// states (0094). disabled is drawn only at state=default. The default comes first.
function textAreaVariants() {
  return [['default', false, false], ['focus', false, false], ['default', true, false], ['focus', true, false], ['default', false, true]].map(([state, invalid, disabled]) => ({ state, invalid, disabled }));
}

// Every Checkbox variant: unchecked, checked and mixed, each with focus and
// invalid drawn as Figma-only states, and disabled only at state=default
// (0097). The default comes first.
function checkboxVariants() {
  const list = [];
  for (const checked of ['false', 'true', 'mixed']) {
    for (const [state, invalid, disabled] of [['default', false, false], ['focus', false, false], ['default', true, false], ['focus', true, false], ['default', false, true]]) {
      list.push({ checked, state, invalid, disabled });
    }
  }
  return list;
}

// Every Radio group variant: each direction, with invalid and disabled drawn
// as Figma-only states (0098). Focus is drawn on an option. Vertical first.
function radioGroupVariants(directions) {
  const list = [];
  for (const direction of [directions.default, ...directions.values.filter((value) => value !== directions.default)]) {
    for (const [invalid, disabled] of [[false, false], [true, false], [false, true]]) list.push({ direction, invalid, disabled });
  }
  return list;
}

// Every Switch variant: off and on, at rest and focused, and disabled at rest
// (0099). state is Figma's alone.
function switchVariants() {
  const list = [];
  for (const checked of [false, true]) {
    for (const [state, disabled] of [['default', false], ['focus', false], ['default', true]]) list.push({ checked, state, disabled });
  }
  return list;
}

// Every Search field variant: each size empty, with text, focused with text,
// and disabled with text (0101). state and filled are Figma's alone. md first.
function searchFieldVariants(sizes) {
  const list = [];
  for (const size of [sizes.default, ...sizes.values.filter((value) => value !== sizes.default)]) {
    for (const [state, filled, disabled] of [['default', false, false], ['default', true, false], ['focus', true, false], ['default', true, true]]) {
      list.push({ size, state, filled, disabled });
    }
  }
  return list;
}

// Every Text field variant: each size, with focus, invalid and disabled drawn
// as Figma-only states (0093). disabled is drawn only at state=default. The
// default comes first.
function textFieldVariants(sizes) {
  const list = [];
  for (const size of [sizes.default, ...sizes.values.filter((value) => value !== sizes.default)]) {
    for (const [state, invalid, disabled] of [['default', false, false], ['focus', false, false], ['default', true, false], ['focus', true, false], ['default', false, true]]) {
      list.push({ size, state, invalid, disabled });
    }
  }
  return list;
}

const textStyleFor = (variant) => variant.replace('-', '/');
const headingStyleFor = (size) => (size === 'display' ? 'display' : `heading/${size}`);

// A code prop's type and default, as the Props table shows them.
export function codeType(prop) {
  let type = prop.type;
  if (prop.values && prop.values.length <= 6) type = prop.values.map((value) => (typeof value === 'string' ? `'${value}'` : value)).join(' | ');
  else if (prop.values) type = `${prop.type}, one of ${prop.values.length}`;
  const fallback = 'default' in prop ? (typeof prop.default === 'string' ? `'${prop.default}'` : String(prop.default)) : prop.required ? 'required' : 'none';
  return `${type} · ${fallback}`;
}

function propRows(name, props) {
  return props.map((prop) => {
    const row = figmaProps[name][prop.name];
    if (!row) throw new Error(`${name}: no Figma row for the ${prop.name} prop`);
    return { prop: prop.name, codeType: codeType(prop), ...row };
  });
}

// A component's docs page and metadata file name: Icon button is icon-button.
const slug = (name) => name.toLowerCase().replaceAll(' ', '-');

function docsFor(metadata, version) {
  const { platforms, accessibility } = metadata;
  const imports = [];
  if (platforms.web.supported) imports.push(`import { ${metadata.code} } from '@squilp/react';`);
  if (platforms.ios.supported || platforms.android.supported) imports.push(`import { ${metadata.code} } from '@squilp/react-native';`);
  return {
    overline: ['COMPONENT', metadata.category.toUpperCase(), `v${version}`, metadata.status.toUpperCase()].join(' · '),
    summary: metadata.summary,
    status: 'Built from the code by packages/core/figma: never edit it by hand.',
    link: `${DOCS}${slug(metadata.name)}/`,
    when: metadata.usage.when,
    whenNot: metadata.usage.whenNot.map(({ situation, instead }) => `${situation} Use ${instead}.`),
    accessibility: [accessibility.role, ...accessibility.keyboard.map(({ keys, action }) => `${keys}: ${action}`), ...accessibility.announced.map((said) => `Announced: ${said[0].toLowerCase()}${said.slice(1)}`)],
    imports,
  };
}

// The data each page script runs on. lists are the value lists from the built
// @squilp/core; metadata maps component names to their metadata files. name is
// the script's name, page the Figma page it builds on.
export function pages({ metadata, icons, lists, version }) {
  const prop = (name, propName) => metadata[name].api.props.find((p) => p.name === propName);
  const base = (name) => ({ name, page: name, version, source: `metadata/components/${slug(metadata[name].name)}.json`, docs: docsFor(metadata[name], version), props: propRows(name, metadata[name].api.props) });

  const textVariant = prop('Text', 'variant');
  const iconSize = prop('Icon', 'size');
  return [
    { ...base('Grid'), kind: 'grid', gridStyles: ['layout/compact', 'layout/medium', 'layout/expanded'], gaps: lists.gridGaps },
    {
      ...base('Text'),
      kind: 'text',
      variants: [textVariant.default, ...textVariant.values.filter((v) => v !== textVariant.default)].map((v) => ({ value: v, style: textStyleFor(v) })),
      sample: 'Text',
    },
    {
      ...base('Heading'),
      kind: 'heading',
      variants: [lists.headingSizeForLevel[1], ...lists.headingSizes.filter((s) => s !== lists.headingSizeForLevel[1])].map((v) => ({ value: v, style: headingStyleFor(v) })),
      sample: 'Heading',
    },
    {
      name: 'Icons',
      page: 'Icon',
      kind: 'icons',
      // filled is left out where it is the outlined path, to keep the script short.
      icons: icons.map(({ name, symbol, description, path, filled }) => ({ name, symbol, description, path, ...(filled === path ? {} : { filled }) })),
    },
    {
      ...base('Icon'),
      kind: 'icon',
      sizes: [iconSize.default, ...iconSize.values.filter((v) => v !== iconSize.default)],
      glyphs: icons.map((icon) => icon.name),
      // An icon with a filled shape of its own, so the sizes row shows the two apart.
      shown: icons.find((icon) => icon.filled !== icon.path).name,
    },
    {
      ...base('Stack'),
      kind: 'stack',
      variants: [
        ...['none', ...lists.verticalGaps].map((gap) => ({ direction: 'vertical', gap, variable: gap === 'none' ? null : `space/stack/${gap}` })),
        ...['none', ...lists.horizontalGaps].map((gap) => ({ direction: 'horizontal', gap, variable: gap === 'none' ? null : `space/inline/${gap}` })),
      ],
    },
    {
      ...base('Button'),
      kind: 'button',
      variants: buttonVariants(prop('Button', 'variant'), prop('Button', 'size')),
      glyphs: icons.map((icon) => icon.name),
      iconStart: 'add',
      iconEnd: 'next',
      sample: 'Button',
    },
    {
      ...base('IconButton'),
      name: 'Icon button',
      page: 'Icon button',
      kind: 'iconbutton',
      variants: buttonVariants(prop('IconButton', 'variant'), prop('IconButton', 'size')),
      glyphs: icons.map((icon) => icon.name),
      icon: 'edit',
    },
    {
      ...base('ButtonGroup'),
      name: 'Button group',
      page: 'Button group',
      kind: 'buttongroup',
      aligns: lists.buttonGroupAligns,
      // Wide enough for a few buttons: a slot wraps only at a fixed width.
      width: 400,
    },
    {
      ...base('Card'),
      kind: 'card',
      variants: [{ pressable: false, state: 'default' }, ...['default', 'hover', 'pressed', 'focus'].map((state) => ({ pressable: true, state }))],
      // A card's usual width in a list, and a 16:9 image at that width.
      width: 320,
      mediaHeight: 180,
    },
    { ...base('Link'), kind: 'link', variants: linkVariants(prop('Link', 'variant')), sample: 'View the bracket' },
    {
      ...base('Popover'),
      kind: 'popover',
      variants: [false, true],
      trigger: 'Match details',
      title: 'Quarterfinal - W1',
      body: 'Winner advances to Semifinal - W5. Loser finishes 5th.',
    },
    {
      ...base('TextField'),
      name: 'Text field',
      page: 'Text field',
      kind: 'textfield',
      variants: textFieldVariants(prop('TextField', 'size')),
      glyphs: icons.map((icon) => icon.name),
      iconStart: 'search',
      // A field's usual width in a form.
      width: 320,
      sample: { label: 'Team name', value: 'Lopez/Reyes', description: 'As it appears on the bracket.', error: 'Enter a team name.', prefix: '$', suffix: 'pts' },
    },
    {
      ...base('TextArea'),
      name: 'Text area',
      page: 'Text area',
      kind: 'textarea',
      variants: textAreaVariants(),
      // A field's usual width in a form, and the rows it shows when empty.
      width: 320,
      rows: Number(prop('TextArea', 'rows').default),
      sample: { label: 'Match notes', value: 'Wind from the east all afternoon.\nCourt 2 lights flicker after dark.', description: 'Anything the next team should know.', error: 'Write a note for the scorekeeper.', count: '68 of 500 characters' },
    },
    {
      ...base('Select'),
      name: 'Select',
      page: 'Select',
      kind: 'select',
      variants: textFieldVariants(prop('Select', 'size')),
      width: 320,
      sample: { label: 'Court', value: 'Court 2', description: 'Where the match is played.', error: 'Choose a court for the match.' },
    },
    {
      ...base('Combobox'),
      name: 'Combobox',
      page: 'Combobox',
      kind: 'combobox',
      variants: textFieldVariants(prop('Combobox', 'size')),
      width: 320,
      sample: { label: 'Team', value: 'Dig Deep', description: 'As on the entry form.', error: 'Choose your team.', typed: 'sp', matches: ['Spike Lee', 'Top Spin'] },
    },
    {
      ...base('Checkbox'),
      name: 'Checkbox',
      page: 'Checkbox',
      kind: 'checkbox',
      variants: checkboxVariants(),
      width: 320,
      sample: { label: 'Email me the schedule', description: 'Sent the evening before each match day.', error: 'Agree to the rules to enter.' },
    },
    {
      ...base('RadioGroup'),
      name: 'Radio group',
      page: 'Radio group',
      kind: 'radiogroup',
      variants: radioGroupVariants(prop('RadioGroup', 'direction')),
      width: 320,
      sample: { label: 'Division', description: 'As on the entry form.', error: 'Choose a division.', options: ['Open', 'AA', 'A'], option: 'Open', optionDescription: 'Any level.' },
    },
    {
      ...base('Switch'),
      name: 'Switch',
      page: 'Switch',
      kind: 'switch',
      variants: switchVariants(),
      width: 320,
      sample: { label: 'Show scores live', description: 'Scores update as each rally ends.' },
    },
    {
      ...base('Slider'),
      name: 'Slider',
      page: 'Slider',
      kind: 'slider',
      variants: [
        { state: 'default', disabled: false },
        { state: 'focus', disabled: false },
        { state: 'default', disabled: true },
      ],
      width: 320,
      sample: { label: 'Break between matches', value: '15 minutes', description: 'Teams warm up during the break.', fill: 0.6 },
    },
    {
      ...base('SearchField'),
      name: 'Search field',
      page: 'Search field',
      kind: 'searchfield',
      variants: searchFieldVariants(prop('SearchField', 'size')),
      width: 320,
      sample: { label: 'Search teams', value: 'Spikers', placeholder: 'Team or club', description: 'Searches every division.' },
    },
    {
      ...base('DatePicker'),
      name: 'Date picker',
      page: 'Date picker',
      kind: 'datepicker',
      variants: textFieldVariants(prop('DatePicker', 'size')),
      width: 320,
      sample: {
        label: 'Match day',
        value: lists.longDate('2026-09-13', 'en-US'),
        description: lists.datePickerWords.example(lists.exampleDate('en-US', '2026')),
        error: lists.datePickerWords.unreadable(lists.exampleDate('en-US', '2026')),
        month: lists.monthTitle('2026-09-13', 'en-US'),
        weekdays: lists.weekdayNames(0, 'en-US').map((day) => day.short),
        weeks: lists.monthWeeks('2026-09-13', 0).map((week) => week.map((day) => (day ? String(Number(day.slice(8))) : ''))),
        chosen: '13',
        // The days before the 5th are outside the limits.
        first: 5,
      },
    },
    {
      ...base('Spinner'),
      name: 'Spinner',
      page: 'Spinner',
      kind: 'spinner',
      // md, the default, first, as Figma takes the first variant as the default.
      variants: ((sizes) => [sizes.default, ...sizes.values.filter((size) => size !== sizes.default)])(prop('Spinner', 'size')).map((size) => ({ size })),
    },
    {
      ...base('ProgressBar'),
      name: 'Progress bar',
      page: 'Progress bar',
      kind: 'progressbar',
      variants: [40, 0, 25, 50, 75, 100].map((progress) => ({ progress })),
      width: 320,
      sample: { label: 'Uploading roster', shown: '40%', description: 'Pool play, Saturday.' },
    },
    {
      ...base('Badge'),
      name: 'Badge',
      page: 'Badge',
      kind: 'badge',
      // tone by variant by size, the defaults first: 28 variants.
      variants: ['neutral', 'accent', 'info', 'success', 'warning', 'danger', 'live'].flatMap((tone) => ['subtle', 'solid'].flatMap((variant) => ['md', 'sm'].map((size) => ({ tone, variant, size })))),
      glyphs: { info: 'info', success: 'success', warning: 'warning', danger: 'error' },
    },
    {
      ...base('Skeleton'),
      name: 'Skeleton',
      page: 'Skeleton',
      kind: 'skeleton',
      variants: prop('Skeleton', 'shape').values.map((shape) => ({ shape })),
      width: 320,
    },
    {
      ...base('Alert'),
      name: 'Alert',
      page: 'Alert',
      kind: 'alert',
      variants: prop('Alert', 'tone').values.map((tone) => ({ tone })),
      glyphs: { info: 'info', success: 'success', warning: 'warning', danger: 'error' },
      width: 480,
      sample: { title: 'Match moved', message: 'Hawks against Owls now plays on court 3 at 7 pm.' },
    },
    {
      ...base('Tooltip'),
      name: 'Tooltip',
      page: 'Tooltip',
      kind: 'tooltip',
      // Figma's side shows both places; code picks above, or below when there is no room.
      variants: [{ side: 'above' }, { side: 'below' }],
      sample: { content: 'Edit match', icon: 'edit', label: 'Edit' },
    },
    {
      ...base('Toast'),
      // Toasts come from useToast, under one ToastProvider.
      docs: { ...base('Toast').docs, imports: ["import { ToastProvider, useToast } from '@squilp/react';", "import { ToastProvider, useToast } from '@squilp/react-native';"] },
      name: 'Toast',
      page: 'Toast',
      kind: 'toast',
      variants: prop('Toast', 'tone').values.map((tone) => ({ tone })),
      glyphs: { info: 'info', success: 'success', warning: 'warning', danger: 'error' },
      width: 400,
      sample: { message: 'Scores sent', action: 'Undo' },
    },
    {
      ...base('Dialog'),
      kind: 'dialog',
      // The defaults first, so the set's default variant is code's: a dialog at md.
      variants: ['dialog', 'alertdialog'].flatMap((role) => ['md', 'sm'].map((size) => ({ role, size }))),
      sample: {
        dialog: { title: 'Edit match', description: 'Change the court or the start time.', body: 'Court 2 at 10:30.', actions: ['Cancel', 'Save'] },
        alertdialog: { title: 'Remove this match?', description: 'Its scores go too.', body: 'Quarterfinal - W1, Court 2.', actions: ['Cancel', 'Remove'] },
      },
    },
    {
      ...base('Sheet'),
      kind: 'sheet',
      // Figma's own: code is as wide as the screen up to size.overlay.md.
      variants: [
        { side: 'bottom', screen: 'compact', width: 'size/overlay/sm' },
        { side: 'bottom', screen: 'regular', width: 'size/overlay/md' },
        { side: 'start', screen: 'compact', width: 'size/overlay/sm' },
      ],
      sample: { title: 'Match details', description: 'Quarterfinal - W1, Court 2.', body: 'Winner advances to Semifinal - W5. Loser finishes 5th.', action: 'Done' },
    },
    {
      ...base('Divider'),
      kind: 'divider',
      variants: [{ orientation: 'horizontal' }, { orientation: 'vertical' }],
      sample: { before: 'Pool A', after: 'Pool B' },
    },
    {
      ...base('Avatar'),
      kind: 'avatar',
      // The defaults first: a circle at md.
      variants: ['circle', 'square'].flatMap((shape) => ['md', 'sm', 'lg'].map((size) => ({ shape, size }))),
      sample: { initials: 'NG', name: 'Net Gains VC', crest: 'SP', team: 'Spikers' },
    },
    {
      ...base('Tag'),
      kind: 'tag',
      // link by tone by size, the defaults first: 28 variants, Badge's subtle look (0147).
      variants: ['false', 'true'].flatMap((link) => ['neutral', 'accent', 'info', 'success', 'warning', 'danger', 'live'].flatMap((tone) => ['md', 'sm'].map((size) => ({ tone, size, link })))),
      glyphs: { info: 'info', success: 'success', warning: 'warning', danger: 'error' },
      sample: { label: 'Division 1', filters: ['Division 1', 'Women', 'Saturday'], results: [['success', 'Gold bracket', 'true'], ['info', 'Silver bracket', 'true'], ['neutral', 'Eliminated', 'false']] },
    },
    {
      ...base('EmptyState'),
      name: 'Empty state',
      page: 'Empty state',
      kind: 'emptystate',
      // Figma's own: code is centered in its region, at most size.overlay.md wide.
      variants: [
        { screen: 'regular', width: 'size/overlay/md' },
        { screen: 'compact', width: 'size/overlay/sm' },
      ],
      sample: { title: 'No matches yet', description: 'The schedule is published on Friday.', glyph: 'date', action: 'Refresh' },
    },
    {
      ...base('Accordion'),
      kind: 'accordion',
      variants: [{ expanded: false }, { expanded: true }],
      width: 448,
      sample: {
        sections: [
          ['Format', 'Pool play on Saturday, then single elimination on Sunday.'],
          ['Scoring', 'Best of three sets to 25, the third to 15. Win by two.'],
          ['Refunds', 'Full refunds until the schedule is published.'],
        ],
      },
    },
    {
      ...base('List'),
      kind: 'list',
      variants: [
        { pressable: false, state: 'default', disabled: false },
        ...['default', 'hover', 'pressed', 'focus'].map((state) => ({ pressable: true, state, disabled: false })),
        { pressable: true, state: 'default', disabled: true },
      ],
      width: 448,
      sample: {
        rows: [
          ['Sand Sharks vs Dig Deep', 'Court 1 · 9:00', 'SS'],
          ['Block Party vs Ace Ventura', 'Court 2 · 9:00', 'BP'],
          ['Net Gains vs Side Out', 'Court 1 · 10:00', 'NG'],
        ],
        trailing: 'Final',
      },
    },
    {
      ...base('Tabs'),
      kind: 'tabs',
      variants: [{ fitted: false }, { fitted: true }],
      width: 448,
      sample: { tabs: ['Friday', 'Saturday', 'Sunday', 'Monday'], content: 'Pool play on courts 1 to 6.' },
    },
    {
      ...base('Menu'),
      kind: 'menu',
      variants: [{ icons: true }, { icons: false }],
      sample: {
        trigger: 'Match actions',
        items: [
          { label: 'Edit match', glyph: 'edit' },
          { label: 'Share', glyph: 'share' },
          { label: 'Enter score', glyph: 'confirm', disabled: true },
          { label: 'Delete match', glyph: 'remove', danger: true },
        ],
      },
    },
    {
      ...base('Breadcrumbs'),
      kind: 'breadcrumbs',
      variants: [{ levels: 3 }, { levels: 2 }, { levels: 1 }],
      sample: { steps: ['Events', 'Summer Sand Classic', 'Pools'], current: 'Pool A' },
    },
    {
      ...base('Pagination'),
      kind: 'pagination',
      variants: [{ layout: 'regular' }, { layout: 'compact' }],
      sample: { pages: ['1', 'gap', '9', '10', '11', 'gap', '20'], current: '10' },
    },
    {
      ...base('TopAppBar'),
      name: 'Top app bar',
      page: 'Top app bar',
      kind: 'topappbar',
      variants: [{ back: true }, { back: false }],
      sample: { title: 'Pool A', topTitle: 'Events', actions: ['share', 'edit'] },
    },
    {
      ...base('SideNavigation'),
      name: 'Side navigation',
      page: 'Side navigation',
      kind: 'sidenavigation',
      variants: [
        { icons: true, header: false },
        { icons: true, header: true },
        { icons: false, header: false },
        { icons: false, header: true },
      ],
      sample: {
        title: 'Summer Sand Classic',
        description: 'East End Volleyball',
        initials: 'SS',
        items: [
          { label: 'Events', glyph: 'date' },
          { label: 'Teams', glyph: 'team', current: true },
          { label: 'Players', glyph: 'person' },
          { label: 'Settings', glyph: 'settings' },
        ],
        levels: [
          { label: 'Tournament home', glyph: 'favorite' },
          { label: 'Events', glyph: 'date', expanded: true },
          { label: 'Men\u2019s Open', level: 2, expanded: true },
          { label: 'Pools', level: 3, current: true },
          { label: 'Bracket', level: 3 },
          { label: 'Women\u2019s Open', level: 2, expanded: false },
          { label: 'Teams', glyph: 'team' },
          { label: 'Settings', glyph: 'settings' },
        ],
      },
    },
    {
      ...base('BottomNavigation'),
      name: 'Bottom navigation',
      page: 'Bottom navigation',
      kind: 'bottomnavigation',
      variants: [{ places: 4 }, { places: 3 }, { places: 5 }],
      sample: {
        current: 0,
        items: [
          { label: 'Events', glyph: 'date' },
          { label: 'Teams', glyph: 'team' },
          { label: 'Players', glyph: 'person' },
          { label: 'Alerts', glyph: 'notifications' },
          { label: 'Settings', glyph: 'settings' },
        ],
      },
    },
    {
      ...base('DataTable'),
      name: 'Data table',
      page: 'Data table',
      kind: 'datatable',
      variants: [
        { layout: 'table', selectable: false },
        { layout: 'table', selectable: true },
        { layout: 'stacked', selectable: false },
        { layout: 'stacked', selectable: true },
      ],
      sample: {
        caption: 'Pool A standings',
        selected: 1,
        columns: [
          { header: 'Team', align: 'start', sort: 'off' },
          { header: 'Played', align: 'end', sort: 'off' },
          { header: 'Won', align: 'end', sort: 'descending' },
          { header: 'Set ratio', align: 'end', sort: 'none' },
        ],
        rows: [
          ['Dig Deep', '4', '4', '4.00'],
          ['Sandstorm', '4', '3', '2.50'],
          ['Block Party', '4', '1', '0.60'],
          ['Net Gains', '4', '0', '0.20'],
        ],
      },
    },
  ];
}

/* global figma -- the Plugin API global, inside Figma */
// Runs inside Figma. PAGE is replaced with one entry of pages(). Code between
// "// #kinds a,b" and "// #end" goes only into the scripts of those kinds, so
// each script stays under the Figma MCP's 50,000 characters.
async function inFigma(PAGE) {
  const created = [];
  const updated = [];
  const removed = [];

  const variables = {};
  for (const variable of await figma.variables.getLocalVariablesAsync()) variables[variable.name] = variable;
  const variable = (name) => {
    if (!variables[name]) throw new Error(`No ${name} variable: run the token sync first`);
    return variables[name];
  };
  const textStyles = {};
  for (const style of await figma.getLocalTextStylesAsync()) textStyles[style.name] = style;
  const textStyle = (name) => {
    if (!textStyles[name]) throw new Error(`No ${name} text style: run the token sync first`);
    return textStyles[name];
  };
  for (const style of Object.values(textStyles)) await figma.loadFontAsync(style.fontName);
  // A color variable's value in its collection's default mode, aliases followed.
  // Paints and effects start from it: Figma keeps a rebound node's old color otherwise.
  const byId = Object.fromEntries(Object.values(variables).map((entry) => [entry.id, entry]));
  const defaultMode = Object.fromEntries((await figma.variables.getLocalVariableCollectionsAsync()).map((collection) => [collection.id, collection.defaultModeId]));
  const resolved = (entry) => {
    const value = entry.valuesByMode[defaultMode[entry.variableCollectionId]];
    return value && value.type === 'VARIABLE_ALIAS' ? resolved(byId[value.id]) : value;
  };
  const rgb = (name) => {
    const { r, g, b } = resolved(variable(name));
    return { r, g, b };
  };
  const paint = (name) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: rgb(name) }, 'color', variable(name));
  const bind = (node, fields, name) => {
    for (const field of fields) node.setBoundVariable(field, variable(name));
  };

  // The page: after the components divider, in alphabetical order (0029).
  const divider = figma.root.children.find((page) => page.name === '——— COMPONENTS ———');
  if (!divider) throw new Error('No ——— COMPONENTS ——— page');
  let page = figma.root.children.find((candidate) => candidate.name === PAGE.page);
  if (!page) {
    page = figma.createPage();
    page.name = PAGE.page;
    created.push(`page ${PAGE.page}`);
  }
  const siblings = figma.root.children.filter((candidate) => candidate !== page);
  let at = siblings.indexOf(divider) + 1;
  while (at < siblings.length && siblings[at].name.localeCompare(PAGE.page) < 0) at += 1;
  figma.root.insertChild(at, page);
  await figma.setCurrentPageAsync(page);

  // A component set, built or updated in place so instances keep their link.
  // specs: [{ name, build(component) }], the default first. A build reuses the
  // layers it finds, so instances elsewhere keep their overrides.
  const upsertSet = async (setName, specs, parent, description) => {
    let set = parent.findOne((node) => node.type === 'COMPONENT_SET' && node.name === setName);
    const existing = new Map(set ? set.children.map((child) => [child.name, child]) : []);
    const components = [];
    for (const spec of specs) {
      let component = existing.get(spec.name);
      if (!component) {
        component = figma.createComponent();
        component.name = spec.name;
        if (set) set.appendChild(component);
      }
      existing.delete(spec.name);
      await spec.build(component);
      components.push(component);
    }
    for (const extra of existing.values()) {
      removed.push(`${setName} ${extra.name}`);
      extra.remove();
    }
    if (set) {
      updated.push(setName);
    } else {
      set = figma.combineAsVariants(components, parent);
      set.name = setName;
      created.push(setName);
    }
    components.forEach((component, index) => set.insertChild(index, component));
    set.description = description;
    return set;
  };

  // #kinds icons
  // The icons themselves, one set each, outlined and filled, for Icon's name swap.
  if (PAGE.kind === 'icons') {
    let library = page.findOne((node) => node.type === 'SECTION' && node.name === 'Icons');
    if (!library) {
      library = figma.createSection();
      library.name = 'Icons';
      page.appendChild(library);
    }
    const glyphs = [];
    for (const entry of PAGE.icons) {
      const set = await upsertSet(
        `Icons/${entry.name}`,
        [false, true].map((filled) => ({
          name: `filled=${filled}`,
          build: async (component) => {
            component.resizeWithoutConstraints(24, 24);
            component.fills = [];
            const svg = figma.createNodeFromSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 -960 960 960"><path d="${filled ? (entry.filled ?? entry.path) : entry.path}"/></svg>`);
            const drawn = figma.flatten(svg.children, svg);
            const spot = { x: drawn.x, y: drawn.y };
            // The SVG gives each region a black fill of its own, which would hide
            // the glyph's fill: a designer recolors an icon by its glyph's fill.
            const network = drawn.vectorNetwork;
            const plain = { ...network, regions: (network.regions || []).map(({ windingRule, loops }) => ({ windingRule, loops })) };
            let glyph = component.findChild((node) => node.type === 'VECTOR' && node.name === 'glyph');
            if (!glyph) {
              glyph = drawn;
              component.appendChild(glyph);
              glyph.name = 'glyph';
              glyph.fills = [paint('color/text/default')];
            }
            await glyph.setVectorNetworkAsync(plain);
            glyph.x = spot.x;
            glyph.y = spot.y;
            svg.remove();
            glyph.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
            for (const extra of component.children.filter((node) => node !== glyph)) extra.remove();
          },
        })),
        library,
        `${entry.description} Material Symbols Rounded: ${entry.symbol}.`,
      );
      set.layoutMode = 'HORIZONTAL';
      set.primaryAxisSizingMode = 'AUTO';
      set.counterAxisSizingMode = 'AUTO';
      bind(set, ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing'], 'space/3');
      glyphs.push(set);
    }
    library.findChildren((node) => node.type === 'COMPONENT_SET' && !glyphs.includes(node)).forEach((extra) => {
      removed.push(extra.name);
      extra.remove();
    });
    glyphs.forEach((set, index) => {
      set.x = 40 + (index % 6) * 140;
      set.y = 40 + Math.floor(index / 6) * 80;
    });
    library.resizeWithoutConstraints(40 + 6 * 140, 40 + Math.ceil(glyphs.length / 6) * 80);
    return { page: PAGE.page, created, updated, removed, section: { id: library.id, sets: glyphs.length } };
  }
  // #end

  // #kinds grid,text,heading,icon,stack,button,iconbutton,buttongroup,link,card,popover,textfield,textarea,select,combobox,datepicker,checkbox,radiogroup,switch,slider,searchfield,spinner,progressbar,badge,skeleton,alert,tooltip,toast,dialog,sheet,divider,avatar,tag,emptystate,accordion,list,tabs,menu,breadcrumbs,pagination,topappbar,sidenavigation,bottomnavigation,datatable
  // The component pages of other components, for instances (Stack's samples).
  const setOn = async (pageName, setName) => {
    const other = figma.root.children.find((candidate) => candidate.name === pageName);
    if (!other) throw new Error(`No ${pageName} page: run its script first`);
    await other.loadAsync();
    const set = other.findOne((node) => node.type === 'COMPONENT_SET' && node.name === setName);
    if (!set) throw new Error(`No ${setName} component on the ${pageName} page: run its script first`);
    return set;
  };
  const propertyKey = (set, name) => Object.keys(set.componentPropertyDefinitions).find((key) => key.split('#')[0] === name);

  const text = async (characters, style, color, name) => {
    const node = figma.createText();
    node.fontName = textStyle(style).fontName;
    node.characters = characters;
    await node.setTextStyleIdAsync(textStyle(style).id);
    node.fills = [paint(color)];
    if (name) node.name = name;
    return node;
  };
  // A text that wraps at its parent's width. The parent is an auto layout frame.
  const paragraph = async (parent, characters, style, color, name) => {
    const node = await text(characters, style, color, name);
    parent.appendChild(node);
    node.layoutSizingHorizontal = 'FILL';
    node.textAutoResize = 'HEIGHT';
    return node;
  };
  const column = (name, gap) => {
    const frame = figma.createAutoLayout('VERTICAL', { name });
    frame.fills = [];
    bind(frame, ['itemSpacing'], gap);
    return frame;
  };
  const fillWidth = (parent, child) => {
    parent.appendChild(child);
    child.layoutSizingHorizontal = 'FILL';
    return child;
  };
  const corners = (node, name) => bind(node, ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'], name);
  const pad = (node, vertical, horizontal = vertical) => {
    bind(node, ['paddingTop', 'paddingBottom'], vertical);
    bind(node, ['paddingLeft', 'paddingRight'], horizontal);
  };
  // A stroke on some sides only: sides maps Top, Right, Bottom and Left to a width variable or null.
  const sideStroke = (node, color, sides) => {
    node.strokes = [paint(color)];
    node.strokeAlign = 'INSIDE';
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      if (sides[side]) bind(node, [`stroke${side}Weight`], sides[side]);
      else node[`stroke${side}Weight`] = 0;
    }
  };

  // A documentation frame, as on Lock In's pages: a white card with a border,
  // an accent overline, a title and an introduction, then sections.
  const docFrame = async (name, overline, title, intro, width = 1200) => {
    for (const old of page.children.filter((node) => node.name === name)) {
      old.remove();
      removed.push(name);
    }
    const frame = figma.createAutoLayout('VERTICAL', { name });
    frame.counterAxisSizingMode = 'FIXED';
    frame.resize(width, frame.height);
    frame.fills = [paint('color/background/raised')];
    frame.strokes = [paint('color/border/default')];
    bind(frame, ['strokeWeight'], 'border/width/thin');
    corners(frame, 'radius/container');
    pad(frame, 'space/12');
    bind(frame, ['itemSpacing'], 'space/8');
    const header = fillWidth(frame, column('Header', 'space/4'));
    await paragraph(header, overline, 'overline', 'color/text/accent', 'Overline');
    await paragraph(header, title, 'heading/xl', 'color/text/default', 'Title');
    if (intro) await paragraph(header, intro, 'body/lg', 'color/text/muted', 'Intro');
    page.appendChild(frame);
    created.push(name);
    return frame;
  };
  const bullets = async (parent, lines, style = 'body/sm') => {
    for (const line of lines) await paragraph(parent, `• ${line}`, style, 'color/text/default');
  };
  // A tinted card with a colored top edge: When to use, When not to use, Accessibility.
  const card = async (parent, title, lines, background, edge) => {
    const box = column(title, 'space/3');
    parent.appendChild(box);
    box.layoutSizingHorizontal = 'FILL';
    box.layoutSizingVertical = 'FILL';
    box.fills = [paint(background)];
    sideStroke(box, edge, { Top: 'border/width/thick' });
    corners(box, 'radius/container');
    pad(box, 'space/6');
    await paragraph(box, title, 'heading/sm', 'color/text/default', 'Title');
    await bullets(box, lines);
    return box;
  };
  const section = async (frame, title, lines) => {
    const group = fillWidth(frame, column(title, 'space/3'));
    await paragraph(group, title, 'heading/sm', 'color/text/default', 'Title');
    await bullets(group, lines, 'body/md');
    return group;
  };

  const docs = async () => {
    const frame = await docFrame(`Docs / ${PAGE.name}`, PAGE.docs.overline, PAGE.name, PAGE.docs.summary);
    const header = frame.findChild((node) => node.name === 'Header');
    await paragraph(header, `${PAGE.docs.status} Docs: ${PAGE.docs.link}`, 'label/md', 'color/text/muted', 'Status');
    const cards = figma.createAutoLayout('HORIZONTAL', { name: 'Guidance' });
    cards.fills = [];
    bind(cards, ['itemSpacing'], 'space/6');
    fillWidth(frame, cards);
    await card(cards, 'When to use', PAGE.docs.when, 'color/background/success-subtle', 'color/background/success');
    await card(cards, 'When not to use', PAGE.docs.whenNot, 'color/background/danger-subtle', 'color/border/danger');
    await card(cards, 'Accessibility', PAGE.docs.accessibility, 'color/background/info-subtle', 'color/background/info');
    const code = fillWidth(frame, column('Import', 'space/2'));
    code.fills = [paint('color/background/subtle')];
    corners(code, 'radius/control');
    pad(code, 'space/4', 'space/6');
    await paragraph(code, PAGE.docs.imports.join('\n'), 'code', 'color/text/default', 'Code');
    return frame;
  };

  // A Figma property's type and default, read from the component set.
  const figmaType = async (set, row) => {
    if (!row.property) return row.figmaType;
    const key = propertyKey(set, row.property);
    if (!key) throw new Error(`No ${row.property} property on ${set.name}`);
    const definition = set.componentPropertyDefinitions[key];
    if (definition.type === 'VARIANT') return `VARIANT: ${definition.variantOptions.join(', ')} · ${definition.defaultValue}`;
    if (definition.type === 'TEXT') return `TEXT · "${definition.defaultValue}"`;
    if (definition.type === 'INSTANCE_SWAP') {
      const main = await figma.getNodeByIdAsync(definition.defaultValue);
      return `INSTANCE_SWAP · ${main && main.parent.type === 'COMPONENT_SET' ? main.parent.name : main ? main.name : 'none'}`;
    }
    return definition.type;
  };

  // Props: Lock In's table. Each code prop next to its Figma property, both
  // types and defaults, a status, and a summary of where they differ.
  const props = async (set) => {
    const frame = await docFrame(`Props / ${PAGE.name}`, `PROPS · FIGMA ↔ CODE · ${PAGE.name.toUpperCase()} · v${PAGE.version}`, 'Props', `Built from ${PAGE.source} and the component set: names and values match unless a row says otherwise.`);
    const groups = ['Differs', 'Code only', 'Figma only'].map((status) => [status, PAGE.props.filter((row) => row.status === status).map((row) => row.prop)]).filter(([, names]) => names.length);
    const summary = fillWidth(frame, column('Where Figma and code differ', 'space/3'));
    summary.fills = [paint('color/background/warning-subtle')];
    corners(summary, 'radius/container');
    pad(summary, 'space/6');
    await paragraph(summary, 'Where Figma and code differ', 'heading/sm', 'color/text/default', 'Title');
    await bullets(summary, groups.length ? groups.map(([status, names]) => `${status} (${names.length}): ${names.join(', ')}.`) : ['Nothing: every prop matches.']);

    const table = fillWidth(frame, figma.createAutoLayout('VERTICAL', { name: 'Table' }));
    table.fills = [];
    table.strokes = [paint('color/border/default')];
    bind(table, ['strokeWeight'], 'border/width/thin');
    table.strokeAlign = 'INSIDE';
    corners(table, 'radius/container');
    table.clipsContent = true;
    const widths = [120, 140, 200, 210, 90, 232];
    const tint = { Differs: 'color/background/warning-subtle', 'Code only': 'color/background/info-subtle', 'Figma only': 'color/background/info-subtle' };
    const row = async (cells, name, background, last) => {
      const line = figma.createAutoLayout('HORIZONTAL', { name });
      fillWidth(table, line);
      line.fills = background ? [paint(background)] : [];
      pad(line, 'space/3', 'space/4');
      bind(line, ['itemSpacing'], 'space/4');
      if (!last) sideStroke(line, 'color/border/default', { Bottom: 'border/width/thin' });
      for (const [index, cell] of cells.entries()) {
        const style = name === 'Head' ? 'label/md' : index < 2 ? 'code' : 'body/sm';
        const node = await text(cell, style, 'color/text/default');
        line.appendChild(node);
        node.resize(widths[index], node.height);
        node.textAutoResize = 'HEIGHT';
      }
    };
    await row(['Code prop', 'Figma property', 'Code type · default', 'Figma type · default', 'Status', 'Notes'], 'Head', 'color/background/subtle');
    for (const [index, entry] of PAGE.props.entries()) {
      await row([entry.prop, entry.figma, entry.codeType, await figmaType(set, entry), entry.status, entry.notes], entry.prop, tint[entry.status], index === PAGE.props.length - 1);
    }
    await paragraph(frame, 'Row colors: yellow = differs, blue = exists on one side only. The Status column says the same in words.', 'caption', 'color/text/muted', 'Legend');
    return frame;
  };

  // Prototype: the component in use, as instances.
  const prototype = async (build) => {
    const frame = await docFrame(`Prototype / ${PAGE.name}`, 'PROTOTYPE', `${PAGE.name} in use`);
    const area = fillWidth(frame, column('Examples', 'space/6'));
    await build(area);
    return frame;
  };
  // #end

  // #kinds text,heading,icon
  const arrange = (set, columns) => {
    set.layoutMode = 'HORIZONTAL';
    set.layoutWrap = 'WRAP';
    set.primaryAxisSizingMode = 'FIXED';
    set.counterAxisSizingMode = 'AUTO';
    set.counterAxisAlignItems = 'CENTER';
    bind(set, ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing', 'counterAxisSpacing'], 'space/6');
    const widest = Math.max(...set.children.map((child) => child.width));
    set.resize(48 + columns * widest + (columns - 1) * 24, set.height);
  };
  // #end

  // #kinds stack,button,iconbutton,buttongroup,link,card,popover,textfield,textarea,select,combobox,datepicker,checkbox,radiogroup,switch,slider,searchfield,spinner,progressbar,badge,skeleton,alert,tooltip,toast,dialog,sheet,divider,avatar,tag,emptystate,accordion,list,tabs,menu,breadcrumbs,pagination,topappbar,sidenavigation,bottomnavigation,datatable
  // A grid with one row per value of the first properties (parts of them), for
  // sets whose variants differ in size so much that wrapping mixes the rows.
  const arrangeRows = (set, parts = 1) => {
    set.layoutMode = 'NONE';
    const rowOf = (child) => child.name.split(',').slice(0, parts).join(',');
    const rows = [...new Set(set.children.map(rowOf))];
    const cellWidth = Math.max(...set.children.map((child) => child.width)) + 24;
    const cellHeight = Math.max(...set.children.map((child) => child.height)) + 24;
    const columns = Math.max(...rows.map((row) => set.children.filter((child) => rowOf(child) === row).length));
    for (const [rowIndex, row] of rows.entries()) {
      set.children.filter((child) => rowOf(child) === row).forEach((child, index) => {
        child.x = 24 + index * cellWidth;
        child.y = 24 + rowIndex * cellHeight;
      });
    }
    set.resizeWithoutConstraints(24 + columns * cellWidth, 24 + rows.length * cellHeight);
  };
  const clear = (node) => {
    for (const child of [...node.children]) child.remove();
  };
  // #end

  // #kinds card,list
  // Shows a slot with a boolean property and keeps it a slot. A layer's
  // references are set together: visible alone drops the slot's own link, and
  // Figma then saves it as a frame. A slot built again reuses the first
  // property of its name, so instances keep their content, and the extra
  // properties its rebuild made go.
  const linkSlot = (set, name, visible) => {
    const definitions = set.componentPropertyDefinitions;
    const [first, ...extra] = Object.keys(definitions).filter((key) => definitions[key].type === 'SLOT' && key.split('#')[0] === name);
    for (const component of set.children) component.findChild((node) => node.name === name).componentPropertyReferences = { slotContentId: first, visible };
    for (const key of extra) set.deleteComponentProperty(key);
  };
  // #end

  // Docs over the component, the Prototype under it, and Props to the right,
  // as on Lock In's pages (0073).
  let componentNode = null;
  const column1 = [];
  let propsFrame = null;

  // #kinds grid
  if (PAGE.kind === 'grid') {
    column1.push(await docs());
    const guide = await docFrame(`Layout / ${PAGE.name}`, 'IN FIGMA', 'Grid has no Figma component', 'Grid sizes its columns by its own width, which a Figma component cannot follow. Build a grid from a frame instead.');
    await section(guide, 'Columns', [
      `Apply a layout grid style to the frame: ${PAGE.gridStyles.join(', ')}. They hold the layout grid’s columns, gutter and margin for each size class.`,
      'For a count of your own, 1 to 12, add a column grid and leave its gutter bound to the size class’s gutter variable.',
    ]);
    await section(guide, 'Cells and gap', [
      'Give the frame grid auto layout with the number of columns, and put one cell in each place, in reading order.',
      `For gap ${PAGE.gaps.join(', ')}, bind the row gap to space/stack/<gap> and the column gap to space/inline/<gap>. Without a gap, bind both to layout/grid/gutter/<size class>, as the code does.`,
    ]);
    column1.push(guide);
    propsFrame = await props(null);
  }
  // #end

  // #kinds text,heading
  // Text and Heading: one variant per text style, with a children text property.
  if (PAGE.kind === 'text' || PAGE.kind === 'heading') {
    const property = PAGE.kind === 'text' ? 'variant' : 'size';
    column1.push(await docs());
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map(({ value, style }) => ({
        name: `${property}=${value}`,
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.fills = [];
          let layer = component.findChild((node) => node.type === 'TEXT' && node.name === 'children');
          if (layer) {
            await layer.setTextStyleIdAsync(textStyle(style).id);
            layer.fills = [paint('color/text/default')];
          } else {
            layer = await text(PAGE.sample, style, 'color/text/default', 'children');
            component.appendChild(layer);
          }
          for (const extra of component.children.filter((node) => node !== layer)) extra.remove();
        },
      })),
      page,
      `${PAGE.docs.summary} ${PAGE.docs.link}`,
    );
    const key = propertyKey(set, 'children') ?? set.addComponentProperty('children', 'TEXT', PAGE.sample);
    for (const component of set.children) component.findChild((node) => node.name === 'children').componentPropertyReferences = { characters: key };
    arrange(set, 3);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        for (const component of set.children) {
          const instance = component.createInstance();
          instance.setProperties({ [key]: `${property} ${component.name.split('=')[1]}` });
          area.appendChild(instance);
        }
      }),
    );
  }
  // #end

  // #kinds icon
  // Icon: a wrapper per size around a nested Icons/<name> instance, swapped by name.
  if (PAGE.kind === 'icon') {
    column1.push(await docs());
    const library = page.findOne((node) => node.type === 'SECTION' && node.name === 'Icons');
    if (!library) throw new Error('No Icons section on the Icon page: run Icons.js first');
    const glyphs = PAGE.glyphs.map((name) => {
      const glyph = library.findChild((node) => node.type === 'COMPONENT_SET' && node.name === `Icons/${name}`);
      if (!glyph) throw new Error(`No Icons/${name} set: run Icons.js first`);
      return glyph;
    });
    const first = glyphs[0].defaultVariant;
    const set = await upsertSet(
      'Icon',
      PAGE.sizes.map((size) => ({
        name: `size=${size}`,
        build: async (component) => {
          component.layoutMode = 'NONE';
          component.fills = [];
          bind(component, ['width', 'height'], `size/icon/${size}`);
          let nested = component.findChild((node) => node.type === 'INSTANCE' && node.name === 'icon');
          if (!nested) {
            nested = first.createInstance();
            component.appendChild(nested);
          }
          for (const extra of component.children.filter((node) => node !== nested)) extra.remove();
          nested.resize(component.width, component.height);
          nested.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
          nested.name = 'icon';
          nested.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} Swap name for the icon, set filled on the nested icon. ${PAGE.docs.link}`,
    );
    const preferredValues = glyphs.map((glyph) => ({ type: 'COMPONENT_SET', key: glyph.key }));
    let key = propertyKey(set, 'name');
    if (key) set.editComponentProperty(key, { defaultValue: first.id, preferredValues });
    else key = set.addComponentProperty('name', 'INSTANCE_SWAP', first.id, { preferredValues });
    for (const component of set.children) component.findChild((node) => node.name === 'icon').componentPropertyReferences = { mainComponent: key };
    arrange(set, 4);
    componentNode = set;
    column1.push(set, library);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const wrapRow = (name) => {
          const row = figma.createAutoLayout('HORIZONTAL', { name });
          row.fills = [];
          row.layoutWrap = 'WRAP';
          bind(row, ['itemSpacing', 'counterAxisSpacing'], 'space/6');
          fillWidth(area, row);
          return row;
        };
        const row = wrapRow('Every icon');
        for (const glyph of glyphs) {
          const cell = column(glyph.name, 'space/2');
          cell.counterAxisAlignItems = 'CENTER';
          row.appendChild(cell);
          const instance = set.defaultVariant.createInstance();
          instance.setProperties({ [key]: glyph.defaultVariant.id });
          cell.appendChild(instance);
          cell.appendChild(await text(glyph.name.replace('Icons/', ''), 'caption', 'color/text/muted'));
        }
        const sizes = wrapRow('Sizes, outlined and filled');
        const shown = glyphs[PAGE.glyphs.indexOf(PAGE.shown)];
        for (const size of set.children) {
          for (const filled of ['false', 'true']) {
            const instance = size.createInstance();
            instance.setProperties({ [key]: shown.defaultVariant.id });
            // A swapped icon takes its component's name, so find it as the exposed instance.
            instance.exposedInstances[0].setProperties({ filled });
            sizes.appendChild(instance);
          }
        }
      }),
    );
  }
  // #end

  // #kinds stack
  // Stack: a children slot laid out in each direction and gap.
  if (PAGE.kind === 'stack') {
    column1.push(await docs());
    const textSet = await setOn('Text', 'Text');
    const textKey = propertyKey(textSet, 'children');
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map(({ direction, gap, variable: gapVariable }) => ({
        name: `direction=${direction}, gap=${gap}`,
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.fills = [];
          let slot = component.findChild((node) => node.type === 'SLOT');
          if (!slot) slot = component.createSlot();
          for (const extra of component.children.filter((node) => node !== slot)) extra.remove();
          slot.name = 'children';
          slot.layoutMode = direction === 'vertical' ? 'VERTICAL' : 'HORIZONTAL';
          slot.primaryAxisSizingMode = 'AUTO';
          slot.counterAxisSizingMode = 'AUTO';
          slot.fills = [];
          if (gapVariable) bind(slot, ['itemSpacing'], gapVariable);
          else {
            slot.setBoundVariable('itemSpacing', null);
            slot.itemSpacing = 0;
          }
          clear(slot);
          for (const sample of ['First', 'Second', 'Third']) {
            const item = textSet.defaultVariant.createInstance();
            item.setProperties({ [textKey]: sample });
            slot.appendChild(item);
          }
        },
      })),
      page,
      `${PAGE.docs.summary} Put content in the children slot. Set align, justify and wrap on the slot’s auto layout. ${PAGE.docs.link}`,
    );
    arrangeRows(set);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const heading = await setOn('Heading', 'Heading');
    const iconSet = await setOn('Icon', 'Icon');
    column1.push(
      await prototype(async (area) => {
        // A match card: a vertical stack holding a heading and a horizontal stack.
        const matchCard = set.children.find((node) => node.name === 'direction=vertical, gap=sm').createInstance();
        area.appendChild(matchCard);
        const cardSlot = matchCard.findAllWithCriteria({ types: ['SLOT'] })[0];
        clear(cardSlot);
        const title = heading.children.find((node) => node.name === 'size=md').createInstance();
        title.setProperties({ [propertyKey(heading, 'children')]: 'Pool A, court 2' });
        cardSlot.appendChild(title);
        const line = set.children.find((node) => node.name === 'direction=horizontal, gap=xs').createInstance();
        cardSlot.appendChild(line);
        const lineSlot = line.findAllWithCriteria({ types: ['SLOT'] })[0];
        clear(lineSlot);
        lineSlot.counterAxisAlignItems = 'CENTER';
        const date = iconSet.defaultVariant.createInstance();
        const dateGlyph = await setOn('Icon', 'Icons/date');
        date.setProperties({ [propertyKey(iconSet, 'name')]: dateGlyph.defaultVariant.id });
        lineSlot.appendChild(date);
        const when = textSet.defaultVariant.createInstance();
        when.setProperties({ [textKey]: 'Saturday, 9:00' });
        lineSlot.appendChild(when);
      }),
    );
  }
  // #end

  // #kinds button,iconbutton
  // Button and Icon button: variant, size, state, disabled and loading as
  // variants, with Button's colors, mask icons and focus ring (0077, 0078).
  if (PAGE.kind === 'button' || PAGE.kind === 'iconbutton') {
    column1.push(await docs());
    const iconPage = figma.root.children.find((candidate) => candidate.name === 'Icon');
    if (!iconPage) throw new Error('No Icon page: run Icons.js first');
    await iconPage.loadAsync();
    const library = iconPage.findOne((node) => node.type === 'SECTION' && node.name === 'Icons');
    if (!library) throw new Error('No Icons section on the Icon page: run Icons.js first');
    const glyphs = PAGE.glyphs.map((name) => {
      const glyph = library.findChild((node) => node.type === 'COMPONENT_SET' && node.name === `Icons/${name}`);
      if (!glyph) throw new Error(`No Icons/${name} set: run Icons.js first`);
      return glyph;
    });
    const glyphFor = (name) => glyphs[PAGE.glyphs.indexOf(name)].defaultVariant;
    const buttonName = (entry) => `variant=${entry.variant}, size=${entry.size}, state=${entry.state}, disabled=${entry.disabled}, loading=${entry.loading}`;
    const fill = (group, role) => role && `color/${group}/${role}`;
    // The focus ring of the web: an outline as thick as border/width/thick, that
    // far outside the edge, with the radius growing to match. A rectangle, as
    // shadows draw nothing around a button without a background.
    const thick = resolved(variable('border/width/thick'));
    const focusRing = (component) => {
      let ring = component.findChild((child) => child.type === 'RECTANGLE' && child.name === 'focus ring');
      if (!ring) {
        ring = figma.createRectangle();
        ring.name = 'focus ring';
        component.appendChild(ring);
      }
      ring.layoutPositioning = 'ABSOLUTE';
      ring.resize(component.width + 4 * thick, component.height + 4 * thick);
      ring.x = -2 * thick;
      ring.y = -2 * thick;
      ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
      ring.fills = [];
      ring.strokes = [paint('color/border/focus')];
      ring.strokeAlign = 'INSIDE';
      bind(ring, ['strokeWeight'], 'border/width/thick');
      ring.cornerRadius = resolved(variable('radius/control')) + 2 * thick;
      return ring;
    };
    // An icon as a mask: the swapped Icons/<name> instance gives the shape and a
    // rectangle in the text color gives the color, so a swap keeps the color (0077).
    const icon = (component, name, glyph, entry) => {
      let holder = component.findChild((child) => child.type === 'FRAME' && child.name === name);
      if (!holder) {
        holder = figma.createFrame();
        holder.name = name;
        component.appendChild(holder);
      }
      holder.fills = [];
      bind(holder, ['width', 'height'], `size/icon/${entry.size}`);
      // The mask is a frame around the instance: a swap replaces the instance
      // and would reset a mask set on it.
      let shape = holder.findChild((child) => child.type === 'FRAME' && child.name === 'shape');
      if (!shape) {
        shape = figma.createFrame();
        shape.name = 'shape';
        holder.appendChild(shape);
      }
      shape.fills = [];
      shape.clipsContent = false;
      let glyphNode = shape.findChild((child) => child.type === 'INSTANCE' && child.name === 'icon');
      if (!glyphNode) {
        glyphNode = glyphFor(glyph).createInstance();
        shape.appendChild(glyphNode);
        glyphNode.name = 'icon';
      }
      let tint = holder.findChild((child) => child.type === 'RECTANGLE' && child.name === 'color');
      if (!tint) {
        tint = figma.createRectangle();
        tint.name = 'color';
        holder.appendChild(tint);
      }
      for (const layer of [shape, tint, glyphNode]) {
        layer.resize(holder.width, holder.height);
        layer.x = 0;
        layer.y = 0;
        layer.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
      }
      for (const extra of shape.children.filter((child) => child !== glyphNode)) extra.remove();
      shape.isMask = true;
      tint.fills = [paint(fill('text', entry.text))];
      for (const extra of holder.children.filter((child) => child !== shape && child !== tint)) extra.remove();
      holder.insertChild(0, shape);
      holder.insertChild(1, tint);
      return holder;
    };
    // The container both share: height, radius, fill, border and no clipping.
    const shell = (component, entry) => {
      component.layoutMode = 'HORIZONTAL';
      component.counterAxisSizingMode = 'FIXED';
      component.primaryAxisAlignItems = 'CENTER';
      component.counterAxisAlignItems = 'CENTER';
      bind(component, ['height'], `size/control/${entry.size}`);
      component.paddingTop = 0;
      component.paddingBottom = 0;
      corners(component, 'radius/control');
      component.fills = entry.background ? [paint(fill('background', entry.background))] : [];
      component.strokes = entry.border ? [paint(fill('border', entry.border))] : [];
      component.strokeAlign = 'INSIDE';
      bind(component, ['strokeWeight'], 'border/width/thin');
      component.effects = [];
      component.clipsContent = false;
    };
    // A ring as thick as border/width/thick, three quarters round.
    const spinner = (component, entry) => {
      let arc = component.findChild((child) => child.type === 'ELLIPSE' && child.name === 'spinner');
      if (!arc) {
        arc = figma.createEllipse();
        arc.name = 'spinner';
        component.appendChild(arc);
      }
      bind(arc, ['width', 'height'], `size/icon/${entry.size}`);
      arc.arcData = { startingAngle: 0, endingAngle: Math.PI * 1.5, innerRadius: 1 - (2 * thick) / arc.width };
      arc.fills = [paint(fill('text', entry.text))];
      return arc;
    };
    // Keeps the layers listed, in order, and the focus ring on focus only.
    const finish = (component, kept, entry) => {
      for (const extra of component.children.filter((child) => !kept.includes(child) && child.name !== 'focus ring')) extra.remove();
      kept.forEach((child, index) => component.insertChild(index, child));
      const ring = component.findChild((child) => child.name === 'focus ring');
      if (entry.state === 'focus') focusRing(component);
      else if (ring) ring.remove();
    };
    let set = null;
    const ensure = (name, type, defaultValue, options) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue, ...(options ?? {}) });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue, options);
    };
    const preferredValues = glyphs.map((glyph) => ({ type: 'COMPONENT_SET', key: glyph.key }));
    const wireIcon = (layer, swap) => {
      layer.findOne((child) => child.type === 'INSTANCE' && child.name === 'icon').componentPropertyReferences = { mainComponent: swap };
    };
    let rows = null;
    let propertiesFor = null;
    // #end

    // #kinds button
    const labelStyle = (entry) => (entry.size === 'sm' ? 'label/md' : 'label/lg');
    set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: buttonName(entry),
        build: async (component) => {
          shell(component, entry);
          component.primaryAxisSizingMode = 'AUTO';
          bind(component, ['paddingLeft', 'paddingRight'], `space/inset/${entry.size}`);
          bind(component, ['itemSpacing'], 'space/inline/sm');
          const kept = [entry.loading ? spinner(component, entry) : icon(component, 'iconStart', PAGE.iconStart, entry)];
          let label = component.findChild((child) => child.type === 'TEXT' && child.name === 'children');
          if (label) {
            await label.setTextStyleIdAsync(textStyle(labelStyle(entry)).id);
            label.fills = [paint(fill('text', entry.text))];
          } else {
            label = await text(PAGE.sample, labelStyle(entry), fill('text', entry.text), 'children');
            component.appendChild(label);
          }
          kept.push(label);
          if (!entry.loading) kept.push(icon(component, 'iconEnd', PAGE.iconEnd, entry));
          finish(component, kept, entry);
        },
      })),
      page,
      `${PAGE.docs.summary} Set the text, turn on showIconStart or showIconEnd and swap the icon. state draws hover, pressed and focus. ${PAGE.docs.link}`,
    );
    const childrenKey = ensure('children', 'TEXT', PAGE.sample);
    const ends = ['Start', 'End'].map((end) => ({
      layer: `icon${end}`,
      show: ensure(`showIcon${end}`, 'BOOLEAN', false),
      swap: ensure(`icon${end}`, 'INSTANCE_SWAP', glyphFor(PAGE[`icon${end}`]).id, { preferredValues }),
    }));
    for (const component of set.children) {
      component.findChild((child) => child.name === 'children').componentPropertyReferences = { characters: childrenKey };
      for (const end of ends) {
        const layer = component.findChild((child) => child.name === end.layer);
        if (!layer) continue;
        layer.componentPropertyReferences = { visible: end.show };
        wireIcon(layer, end.swap);
      }
    }
    // Rows of the Prototype frame: the variant, the text and the icons.
    rows = [
      ['Form actions', [['secondary', 'Cancel'], ['primary', 'Save score']]],
      ['With icons', [['tertiary', 'Add team', { start: 'add' }], ['primary', 'Next round', { end: 'next' }]]],
      ['Loading and danger', [['primary', 'Saving', { loading: true }], ['danger', 'Delete team']]],
    ];
    propertiesFor = ([, label, options]) => {
      const properties = { [childrenKey]: label };
      if (options && options.start) Object.assign(properties, { [ends[0].show]: true, [ends[0].swap]: glyphFor(options.start).id });
      if (options && options.end) Object.assign(properties, { [ends[1].show]: true, [ends[1].swap]: glyphFor(options.end).id });
      return properties;
    };
    // #end

    // #kinds iconbutton
    set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: buttonName(entry),
        build: async (component) => {
          shell(component, entry);
          component.primaryAxisSizingMode = 'FIXED';
          bind(component, ['width'], `size/control/${entry.size}`);
          component.paddingLeft = 0;
          component.paddingRight = 0;
          finish(component, [entry.loading ? spinner(component, entry) : icon(component, 'icon', PAGE.icon, entry)], entry);
        },
      })),
      page,
      `${PAGE.docs.summary} Swap the icon, and write its label in the handoff: screen readers read it. state draws hover, pressed and focus. ${PAGE.docs.link}`,
    );
    const iconKey = ensure('icon', 'INSTANCE_SWAP', glyphFor(PAGE.icon).id, { preferredValues });
    for (const component of set.children) {
      const layer = component.findChild((child) => child.name === 'icon');
      if (layer) wireIcon(layer, iconKey);
    }
    rows = [
      ['Toolbar', [['tertiary', 'edit'], ['tertiary', 'share'], ['tertiary', 'more']]],
      ['Emphasis', [['secondary', 'add'], ['primary', 'confirm'], ['danger', 'remove']]],
      ['Loading', [['secondary', 'download', { loading: true }]]],
    ];
    propertiesFor = ([, glyph]) => ({ [iconKey]: glyphFor(glyph).id });
    // #end

    // #kinds button,iconbutton
    // Prototypes: hover and press move through state, as the pointer does in code.
    const find = (variant, size, state, loading = false) => set.children.find((child) => child.name === `variant=${variant}, size=${size}, state=${state}, disabled=false, loading=${loading}`);
    for (const entry of PAGE.variants.filter((candidate) => candidate.state === 'default' && !candidate.disabled && !candidate.loading)) {
      const to = (state) => ({ type: 'NODE', destinationId: find(entry.variant, entry.size, state).id, navigation: 'CHANGE_TO', transition: null });
      await find(entry.variant, entry.size, 'default').setReactionsAsync([{ trigger: { type: 'ON_HOVER' }, actions: [to('hover')] }]);
      await find(entry.variant, entry.size, 'hover').setReactionsAsync([{ trigger: { type: 'ON_PRESS' }, actions: [to('pressed')] }]);
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        for (const [name, entries] of rows) {
          const line = figma.createAutoLayout('HORIZONTAL', { name });
          line.fills = [];
          bind(line, ['itemSpacing'], 'space/inline/md');
          area.appendChild(line);
          for (const entry of entries) {
            const instance = find(entry[0], 'md', 'default', Boolean(entry[2] && entry[2].loading)).createInstance();
            instance.setProperties(propertiesFor(entry));
            line.appendChild(instance);
          }
        }
      }),
    );
  }
  // #end

  // #kinds buttongroup
  // Button group: a children slot that wraps, at the start or end of its width (0079).
  if (PAGE.kind === 'buttongroup') {
    column1.push(await docs());
    const buttonSet = await setOn('Button', 'Button');
    const textKey = propertyKey(buttonSet, 'children');
    const buttonFor = (variant, label) => {
      const item = buttonSet.children.find((node) => node.name === `variant=${variant}, size=md, state=default, disabled=false, loading=false`).createInstance();
      item.setProperties({ [textKey]: label });
      return item;
    };
    const set = await upsertSet(
      PAGE.name,
      PAGE.aligns.map((align) => ({
        name: `align=${align}`,
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          // resize fixes both axes, so the height hugs again after it.
          component.resize(PAGE.width, component.height);
          component.counterAxisSizingMode = 'FIXED';
          component.primaryAxisSizingMode = 'AUTO';
          component.fills = [];
          let slot = component.findChild((node) => node.type === 'SLOT');
          if (!slot) slot = component.createSlot();
          for (const extra of component.children.filter((node) => node !== slot)) extra.remove();
          slot.name = 'children';
          slot.layoutMode = 'HORIZONTAL';
          slot.layoutSizingHorizontal = 'FILL';
          slot.layoutWrap = 'WRAP';
          slot.counterAxisSizingMode = 'AUTO';
          slot.primaryAxisAlignItems = align === 'end' ? 'MAX' : 'MIN';
          slot.counterAxisAlignItems = 'CENTER';
          slot.fills = [];
          bind(slot, ['itemSpacing'], 'space/inline/sm');
          bind(slot, ['counterAxisSpacing'], 'space/stack/sm');
          clear(slot);
          slot.appendChild(buttonFor('secondary', 'Cancel'));
          slot.appendChild(buttonFor('primary', 'Save score'));
        },
      })),
      page,
      `${PAGE.docs.summary} Put Buttons and Icon buttons in the children slot, primary last, and write the group's label in the handoff when it has one. ${PAGE.docs.link}`,
    );
    arrangeRows(set);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const iconButtons = await setOn('Icon button', 'Icon button');
    const iconKey = propertyKey(iconButtons, 'icon');
    column1.push(
      await prototype(async (area) => {
        const footer = set.children.find((node) => node.name === 'align=end').createInstance();
        area.appendChild(footer);
        const tools = set.defaultVariant.createInstance();
        area.appendChild(tools);
        const slot = tools.findAllWithCriteria({ types: ['SLOT'] })[0];
        clear(slot);
        for (const [variant, glyph] of [['tertiary', 'edit'], ['tertiary', 'share'], ['danger', 'remove']]) {
          const item = iconButtons.children.find((node) => node.name === `variant=${variant}, size=md, state=default, disabled=false, loading=false`).createInstance();
          item.setProperties({ [iconKey]: (await setOn('Icon', `Icons/${glyph}`)).defaultVariant.id });
          slot.appendChild(item);
        }
      }),
    );
  }
  // #end

  // #kinds link
  // Link: the text with its underline, and the next or external icon, recolored
  // on the instance, as Link has no icon to swap (0080).
  if (PAGE.kind === 'link') {
    column1.push(await docs());
    const glyph = async (name) => (await setOn('Icon', `Icons/${name}`)).defaultVariant;
    const thin = resolved(variable('border/width/thin'));
    const thick = resolved(variable('border/width/thick'));
    const linkName = (entry) => `variant=${entry.variant}, external=${entry.external}, state=${entry.state}`;
    // Texts linked to one property share their styling: an edit to one reaches
    // every variant, and linking drops a text decoration. So each label is
    // unlinked while it is styled, linked again below, and underlined by a
    // rectangle bound to border/width/thin or thick, not by a text decoration.
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: linkName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/xs');
          component.fills = [];
          component.clipsContent = false;
          if (entry.variant === 'standalone') bind(component, ['minHeight'], 'size/target/min');
          else {
            component.setBoundVariable('minHeight', null);
            component.minHeight = null;
          }
          let line = component.findChild((node) => node.type === 'FRAME' && node.name === 'text');
          if (!line) {
            line = figma.createAutoLayout('VERTICAL', { name: 'text' });
            component.appendChild(line);
          }
          line.fills = [];
          line.itemSpacing = 0;
          let label = component.findOne((node) => node.type === 'TEXT' && node.name === 'children');
          if (!label) label = await text(PAGE.sample, entry.style, `color/text/${entry.text}`, 'children');
          line.insertChild(0, label);
          label.componentPropertyReferences = {};
          await label.setTextStyleIdAsync(textStyle(entry.style).id);
          label.fills = [paint(`color/text/${entry.text}`)];
          label.textDecoration = 'NONE';
          let rule = line.findChild((node) => node.type === 'RECTANGLE' && node.name === 'underline');
          if (entry.underline) {
            if (!rule) {
              rule = figma.createRectangle();
              rule.name = 'underline';
              line.appendChild(rule);
            }
            rule.layoutSizingHorizontal = 'FILL';
            bind(rule, ['height'], entry.thick ? 'border/width/thick' : 'border/width/thin');
            rule.fills = [paint(`color/text/${entry.text}`)];
          }
          for (const extra of line.children.filter((node) => node !== label && !(entry.underline && node === rule))) extra.remove();
          const kept = [line];
          if (entry.icon) {
            let mark = component.findChild((node) => node.type === 'INSTANCE' && node.name === 'icon');
            const main = await glyph(entry.icon);
            if (!mark) {
              mark = main.createInstance();
              component.appendChild(mark);
              mark.name = 'icon';
            } else mark.swapComponent(main);
            bind(mark, ['width', 'height'], 'size/icon/sm');
            mark.findOne((node) => node.name === 'glyph').fills = [paint(`color/text/${entry.text}`)];
            kept.push(mark);
          }
          let ring = component.findChild((node) => node.type === 'RECTANGLE' && node.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createRectangle();
              ring.name = 'focus ring';
              component.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            const out = thin + thick;
            ring.resize(component.width + 2 * out, component.height + 2 * out);
            ring.x = -out;
            ring.y = -out;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            ring.cornerRadius = resolved(variable('radius/control')) + out;
            kept.push(ring);
          }
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          kept.forEach((node, index) => component.insertChild(index, node));
        },
      })),
      page,
      `${PAGE.docs.summary} Set the text, and write href in the handoff. state draws hover and focus. ${PAGE.docs.link}`,
    );
    const childrenKey = propertyKey(set, 'children') ?? set.addComponentProperty('children', 'TEXT', PAGE.sample);
    for (const entry of PAGE.variants) {
      set.children.find((node) => node.name === linkName(entry)).findOne((node) => node.name === 'children').componentPropertyReferences = { characters: childrenKey };
    }
    const find = (variant, external, state) => set.children.find((node) => node.name === linkName({ variant, external, state }));
    for (const entry of PAGE.variants.filter((candidate) => candidate.state === 'default')) {
      await find(entry.variant, entry.external, 'default').setReactionsAsync([
        { trigger: { type: 'ON_HOVER' }, actions: [{ type: 'NODE', destinationId: find(entry.variant, entry.external, 'hover').id, navigation: 'CHANGE_TO', transition: null }] },
      ]);
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const textSet = await setOn('Text', 'Text');
    const textKey = propertyKey(textSet, 'children');
    const words = (characters, variant = 'variant=body-md') => {
      const item = textSet.children.find((node) => node.name === variant).createInstance();
      item.setProperties({ [textKey]: characters });
      return item;
    };
    const link = (variant, external, label) => {
      const item = find(variant, external, 'default').createInstance();
      item.setProperties({ [childrenKey]: label });
      return item;
    };
    column1.push(
      await prototype(async (area) => {
        // A sentence: Figma cannot put an instance inside a text, so it is a row of them.
        for (const [name, parts] of [
          ['Inline', [words('Pool play ends at noon.'), link('inline', false, 'View the bracket'), words('to see who plays next.')]],
          ['External', [words('Read the'), link('inline', true, 'USA Volleyball rules'), words('before the first match.')]],
          ['Standalone', [link('standalone', false, 'View all matches')]],
          ['Subtle', [words('Scores update every minute.', 'variant=body-sm'), link('subtle', false, 'Privacy')]],
        ]) {
          const line = figma.createAutoLayout('HORIZONTAL', { name });
          line.fills = [];
          line.counterAxisAlignItems = 'BASELINE';
          bind(line, ['itemSpacing'], 'space/inline/xs');
          area.appendChild(line);
          for (const part of parts) line.appendChild(part);
        }
      }),
    );
  }
  // #end

  // #kinds card
  // Card: a raised surface with a media slot, shown by showMedia, and a padded
  // children slot (0081). It does not clip, so the focus ring shows outside it:
  // the media placeholder rounds its own top corners instead.
  if (PAGE.kind === 'card') {
    column1.push(await docs());
    const heading = await setOn('Heading', 'Heading');
    const textSet = await setOn('Text', 'Text');
    const raised = (await figma.getLocalEffectStylesAsync()).find((style) => style.name === 'elevation/raised');
    if (!raised) throw new Error('No elevation/raised effect style: run the token sync first');
    const thick = resolved(variable('border/width/thick'));
    const cardName = (entry) => `pressable=${entry.pressable}, state=${entry.state}`;
    const slotIn = (component, name) => {
      let slot = component.findChild((node) => node.type === 'SLOT' && node.name === name);
      if (!slot) {
        slot = component.createSlot();
        slot.name = name;
      }
      slot.layoutMode = 'VERTICAL';
      slot.layoutSizingHorizontal = 'FILL';
      slot.counterAxisSizingMode = 'AUTO';
      slot.fills = [];
      clear(slot);
      return slot;
    };
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: cardName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          component.itemSpacing = 0;
          component.fills = [paint(entry.state === 'pressed' ? 'color/background/subtle/pressed' : 'color/background/raised')];
          component.strokes = [paint(entry.state === 'hover' ? 'color/border/strong' : 'color/border/default')];
          component.strokeAlign = 'INSIDE';
          bind(component, ['strokeWeight'], 'border/width/thin');
          corners(component, 'radius/container');
          await component.setEffectStyleIdAsync(raised.id);
          component.clipsContent = false;
          const media = slotIn(component, 'media');
          const image = figma.createRectangle();
          image.name = 'image';
          media.appendChild(image);
          image.layoutSizingHorizontal = 'FILL';
          image.resize(image.width, PAGE.mediaHeight);
          image.fills = [paint('color/background/subtle')];
          bind(image, ['topLeftRadius', 'topRightRadius'], 'radius/container');
          const content = slotIn(component, 'children');
          pad(content, 'space/inset/lg');
          bind(content, ['itemSpacing'], 'space/stack/xs');
          const title = heading.children.find((node) => node.name === 'size=md').createInstance();
          title.setProperties({ [propertyKey(heading, 'children')]: 'Pool A, court 2' });
          content.appendChild(title);
          const when = textSet.defaultVariant.createInstance();
          when.setProperties({ [propertyKey(textSet, 'children')]: 'Saturday, 9:00' });
          when.findOne((node) => node.name === 'children').fills = [paint('color/text/muted')];
          content.appendChild(when);
          const kept = [media, content];
          let ring = component.findChild((node) => node.type === 'RECTANGLE' && node.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createRectangle();
              ring.name = 'focus ring';
              component.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            ring.resize(component.width + 4 * thick, component.height + 4 * thick);
            ring.x = -2 * thick;
            ring.y = -2 * thick;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            ring.cornerRadius = resolved(variable('radius/container')) + 2 * thick;
            kept.push(ring);
          }
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          kept.forEach((node, index) => component.insertChild(index, node));
        },
      })),
      page,
      `${PAGE.docs.summary} Put content in the children slot, starting with a Heading; turn on showMedia for an image. pressable draws a card that is one link or button: write its href in the handoff. ${PAGE.docs.link}`,
    );
    const showKey = propertyKey(set, 'showMedia') ?? set.addComponentProperty('showMedia', 'BOOLEAN', false);
    linkSlot(set, 'media', showKey);
    const find = (state) => set.children.find((node) => node.name === cardName({ pressable: true, state }));
    const to = (state) => ({ type: 'NODE', destinationId: find(state).id, navigation: 'CHANGE_TO', transition: null });
    await find('default').setReactionsAsync([{ trigger: { type: 'ON_HOVER' }, actions: [to('hover')] }]);
    await find('hover').setReactionsAsync([{ trigger: { type: 'ON_PRESS' }, actions: [to('pressed')] }]);
    arrangeRows(set);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const row = figma.createAutoLayout('HORIZONTAL', { name: 'Cards' });
        row.fills = [];
        row.counterAxisAlignItems = 'MIN';
        bind(row, ['itemSpacing'], 'space/inline/lg');
        area.appendChild(row);
        row.appendChild(set.defaultVariant.createInstance());
        row.appendChild(find('default').createInstance());
        const withMedia = find('default').createInstance();
        withMedia.setProperties({ [showKey]: true });
        row.appendChild(withMedia);
      }),
    );
  }
  // #end

  // #kinds popover
  // Popover: a trigger slot holding a Button, and under it the children slot,
  // which is the panel, bound to the overlay tokens (0083). A slot sits directly
  // in its component, so the panel is the slot itself. open=false hides it, so
  // both variants keep the same slots.
  if (PAGE.kind === 'popover') {
    column1.push(await docs());
    const button = await setOn('Button', 'Button');
    const heading = await setOn('Heading', 'Heading');
    const textSet = await setOn('Text', 'Text');
    const overlay = (await figma.getLocalEffectStylesAsync()).find((style) => style.name === 'elevation/overlay');
    if (!overlay) throw new Error('No elevation/overlay effect style: run the token sync first');
    const slotIn = (parent, name) => {
      let slot = parent.findChild((node) => node.type === 'SLOT' && node.name === name);
      if (!slot) {
        slot = parent.createSlot();
        slot.name = name;
      }
      slot.layoutMode = 'VERTICAL';
      slot.primaryAxisSizingMode = 'AUTO';
      slot.counterAxisSizingMode = 'AUTO';
      slot.fills = [];
      clear(slot);
      return slot;
    };
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((open) => ({
        name: `open=${open}`,
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'MIN';
          bind(component, ['itemSpacing'], 'space/stack/xs');
          component.fills = [];
          component.clipsContent = false;
          const trigger = slotIn(component, 'trigger');
          const press = button.children.find((node) => node.name.startsWith('variant=secondary, size=md, state=default')).createInstance();
          press.setProperties({ [propertyKey(button, 'children')]: PAGE.trigger });
          trigger.appendChild(press);
          const panel = slotIn(component, 'children');
          panel.counterAxisSizingMode = 'FIXED';
          bind(panel, ['width'], 'size/overlay/sm');
          bind(panel, ['itemSpacing'], 'space/stack/xs');
          pad(panel, 'space/inset/md');
          panel.fills = [paint('color/background/overlay')];
          panel.strokes = [paint('color/border/default')];
          panel.strokeAlign = 'INSIDE';
          bind(panel, ['strokeWeight'], 'border/width/thin');
          corners(panel, 'radius/container');
          await panel.setEffectStyleIdAsync(overlay.id);
          const title = heading.children.find((node) => node.name === 'size=sm').createInstance();
          title.setProperties({ [propertyKey(heading, 'children')]: PAGE.title });
          panel.appendChild(title);
          const body = textSet.defaultVariant.createInstance();
          body.setProperties({ [propertyKey(textSet, 'children')]: PAGE.body });
          panel.appendChild(body);
          body.layoutSizingHorizontal = 'FILL';
          // The text wraps at the panel's width.
          const words = body.findOne((node) => node.type === 'TEXT');
          words.layoutSizingHorizontal = 'FILL';
          words.textAutoResize = 'HEIGHT';
          panel.visible = open;
          for (const extra of component.children.filter((node) => node !== trigger && node !== panel)) extra.remove();
          component.insertChild(0, trigger);
          component.insertChild(1, panel);
        },
      })),
      page,
      `${PAGE.docs.summary} Put one Button or Icon button in the trigger slot and the content in the children slot. open=true draws it open, under its trigger. ${PAGE.docs.link}`,
    );
    const closed = set.children.find((node) => node.name === 'open=false');
    const opened = set.children.find((node) => node.name === 'open=true');
    const to = (target) => ({ type: 'NODE', destinationId: target.id, navigation: 'CHANGE_TO', transition: null });
    await closed.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [to(opened)] }]);
    await opened.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [to(closed)] }]);
    arrangeRows(set);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const row = figma.createAutoLayout('HORIZONTAL', { name: 'Popovers' });
        row.fills = [];
        row.counterAxisAlignItems = 'MIN';
        bind(row, ['itemSpacing'], 'space/inline/lg');
        area.appendChild(row);
        row.appendChild(closed.createInstance());
        row.appendChild(opened.createInstance());
      }),
    );
  }
  // #end

  // #kinds datatable
  // Data table: a Table checkbox, a Table header cell and a Table cell, and
  // the table built from them (0124). Cells are padded by space/inset/sm and
  // space/inset/md over a border/width/thin color/border/default line; headers
  // are label/md in color/text/muted on color/background/subtle, with a
  // size/icon/sm arrow, color/text/accent when sorted; values are body/md.
  // Selected cells are color/background/accent-subtle. The table sits on
  // color/background/raised in a radius/container border at size/overlay/md; layout=stacked draws the
  // compact cards at size/overlay/sm, under sort buttons.
  if (PAGE.kind === 'datatable') {
    column1.push(await docs());
    const iconSet = await setOn('Icon', 'Icon');
    const iconName = propertyKey(iconSet, 'name');
    const glyph = async (name) => (await setOn('Icon', `Icons/${name}`)).defaultVariant;
    const ensureOn = (owner, name, type, defaultValue) => {
      const key = propertyKey(owner, name);
      if (key) {
        owner.editComponentProperty(key, { defaultValue });
        return key;
      }
      return owner.addComponentProperty(name, type, defaultValue);
    };
    const icon = async (name, color, size = 'sm') => {
      const mark = iconSet.children.find((node) => node.name === `size=${size}`).createInstance();
      mark.setProperties({ [iconName]: (await glyph(name)).id });
      for (const shape of mark.findAll((node) => node.name === 'glyph')) shape.fills = [paint(color)];
      return mark;
    };
    const row = (name, gap = 'space/inline/sm') => {
      const frame = figma.createAutoLayout('HORIZONTAL', { name });
      frame.fills = [];
      frame.counterAxisAlignItems = 'CENTER';
      // A row of cells has no gap, and there is no space/0 variable.
      if (gap) bind(frame, ['itemSpacing'], gap);
      else frame.itemSpacing = 0;
      return frame;
    };
    const cellShape = (component) => {
      component.layoutMode = 'HORIZONTAL';
      component.primaryAxisSizingMode = 'AUTO';
      component.counterAxisSizingMode = 'AUTO';
      component.counterAxisAlignItems = 'CENTER';
      bind(component, ['itemSpacing'], 'space/inline/xs');
      bind(component, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
      bind(component, ['paddingLeft', 'paddingRight'], 'space/inset/md');
      bind(component, ['minHeight'], 'size/target/min');
      sideStroke(component, 'color/border/default', { Bottom: 'border/width/thin' });
      for (const extra of [...component.children]) extra.remove();
    };

    const boxSet = await upsertSet(
      'Table checkbox',
      ['false', 'true', 'mixed'].map((checked) => ({
        name: `checked=${checked}`,
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'FIXED';
          component.primaryAxisAlignItems = 'CENTER';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['width', 'height'], 'size/icon/md');
          const on = checked !== 'false';
          component.fills = [paint(on ? 'color/background/accent' : 'color/background/raised')];
          component.strokes = [paint(on ? 'color/border/accent' : 'color/border/strong')];
          component.strokeAlign = 'INSIDE';
          bind(component, ['strokeWeight'], 'border/width/thick');
          component.cornerRadius = resolved(variable('radius/control')) / 2;
          for (const extra of [...component.children]) extra.remove();
          if (on) component.appendChild(await icon(checked === 'mixed' ? 'mixed' : 'confirm', 'color/text/on-accent'));
        },
      })),
      page,
      `A row's checkbox in Data table, or the one for all rows: Checkbox's box, named for screen readers only. ${PAGE.docs.link}`,
    );
    arrangeRows(boxSet, 1);
    const box = (checked) => boxSet.children.find((node) => node.name === `checked=${checked}`).createInstance();

    const headName = (entry) => `sort=${entry.sort}, align=${entry.align}`;
    const headVariants = [];
    for (const sort of ['off', 'none', 'ascending', 'descending']) for (const align of ['start', 'end']) headVariants.push({ sort, align });
    const headSet = await upsertSet(
      'Table header cell',
      headVariants.map((entry) => ({
        name: headName(entry),
        build: async (component) => {
          cellShape(component);
          component.fills = [paint('color/background/subtle')];
          component.primaryAxisAlignItems = entry.align === 'end' ? 'MAX' : 'MIN';
          const words = await text('Won', 'label/md', entry.sort === 'ascending' || entry.sort === 'descending' ? 'color/text/default' : 'color/text/muted', 'header');
          const parts = [words];
          if (entry.sort !== 'off') {
            const sorted = entry.sort !== 'none';
            const mark = await icon(sorted ? 'expand' : 'sort', sorted ? 'color/text/accent' : 'color/text/muted');
            mark.name = 'arrow';
            if (entry.sort === 'ascending') mark.rotation = 180;
            parts.push(mark);
          }
          for (const part of entry.align === 'end' ? parts.reverse() : parts) component.appendChild(part);
        },
      })),
      page,
      `A column header of Data table: set its text, align end for numbers, and sort: off for a column that does not sort, none, ascending or descending. ${PAGE.docs.link}`,
    );
    const headKey = ensureOn(headSet, 'header', 'TEXT', 'Won');
    for (const component of headSet.children) component.findChild((node) => node.name === 'header').componentPropertyReferences = { characters: headKey };
    arrangeRows(headSet, 1);

    const cellName = (entry) => `align=${entry.align}, selected=${entry.selected}`;
    const cellVariants = [];
    for (const selected of [false, true]) for (const align of ['start', 'end']) cellVariants.push({ align, selected });
    const cellSet = await upsertSet(
      'Table cell',
      cellVariants.map((entry) => ({
        name: cellName(entry),
        build: async (component) => {
          cellShape(component);
          component.fills = entry.selected ? [paint('color/background/accent-subtle')] : [];
          component.primaryAxisAlignItems = entry.align === 'end' ? 'MAX' : 'MIN';
          component.appendChild(await text('4', 'body/md', 'color/text/default', 'value'));
        },
      })),
      page,
      `A cell of Data table: set its value, align end for numbers, and selected for a selected row. ${PAGE.docs.link}`,
    );
    const valueKey = ensureOn(cellSet, 'value', 'TEXT', '4');
    for (const component of cellSet.children) component.findChild((node) => node.name === 'value').componentPropertyReferences = { characters: valueKey };
    arrangeRows(cellSet, 1);

    const { columns, rows: sampleRows } = PAGE.sample;
    const selectCell = (frame, checked, selected, head) => {
      const holder = row('select');
      frame.appendChild(holder);
      bind(holder, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
      bind(holder, ['paddingLeft', 'paddingRight'], 'space/inset/md');
      holder.fills = head ? [paint('color/background/subtle')] : selected ? [paint('color/background/accent-subtle')] : [];
      sideStroke(holder, 'color/border/default', { Bottom: 'border/width/thin' });
      holder.appendChild(box(checked));
      holder.layoutSizingVertical = 'FILL';
    };
    const variantName = (entry) => `layout=${entry.layout}, selectable=${entry.selectable}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          bind(component, ['itemSpacing'], 'space/stack/sm');
          component.fills = [];
          component.strokes = [];
          for (const extra of [...component.children]) extra.remove();
          const caption = await text(PAGE.sample.caption, 'heading/xs', 'color/text/default', 'caption');
          component.appendChild(caption);
          const chosen = (index) => entry.selectable && index === PAGE.sample.selected;
          if (entry.layout === 'table') {
            bind(component, ['width'], 'size/overlay/md');
            const table = figma.createAutoLayout('VERTICAL', { name: 'table' });
            component.appendChild(table);
            table.layoutSizingHorizontal = 'FILL';
            table.fills = [paint('color/background/raised')];
            table.strokes = [paint('color/border/default')];
            table.strokeAlign = 'INSIDE';
            bind(table, ['strokeWeight'], 'border/width/thin');
            corners(table, 'radius/container');
            table.clipsContent = true;
            const head = row('header row', null);
            table.appendChild(head);
            head.layoutSizingHorizontal = 'FILL';
            head.counterAxisAlignItems = 'MIN';
            if (entry.selectable) selectCell(head, 'mixed', false, true);
            for (const column of columns) {
              const cell = headSet.children.find((node) => node.name === headName(column)).createInstance();
              cell.setProperties({ [headKey]: column.header });
              head.appendChild(cell);
              cell.layoutGrow = 1;
            }
            for (const [index, values] of sampleRows.entries()) {
              const line = row(`row ${index + 1}`, null);
              table.appendChild(line);
              line.layoutSizingHorizontal = 'FILL';
              line.counterAxisAlignItems = 'MIN';
              if (entry.selectable) selectCell(line, String(chosen(index)), chosen(index), false);
              for (const [column, words] of values.entries()) {
                const cell = cellSet.children.find((node) => node.name === cellName({ align: columns[column].align, selected: chosen(index) })).createInstance();
                cell.setProperties({ [valueKey]: words });
                line.appendChild(cell);
                cell.layoutGrow = 1;
              }
            }
          } else {
            bind(component, ['width'], 'size/overlay/sm');
            const strip = row('sort buttons', 'space/inline/md');
            component.appendChild(strip);
            if (entry.selectable) strip.appendChild(box('mixed'));
            for (const column of columns.filter((entry) => entry.sort !== 'off')) {
              const button = row(column.header, 'space/inline/xs');
              bind(button, ['minHeight'], 'size/target/min');
              const sorted = column.sort !== 'none';
              button.appendChild(await text(column.header, 'label/md', sorted ? 'color/text/default' : 'color/text/muted', 'header'));
              const mark = await icon(sorted ? 'expand' : 'sort', sorted ? 'color/text/accent' : 'color/text/muted');
              if (column.sort === 'ascending') mark.rotation = 180;
              button.appendChild(mark);
              strip.appendChild(button);
            }
            for (const [index, values] of sampleRows.entries()) {
              const card = column(`row ${index + 1}`, 'space/stack/xs');
              component.appendChild(card);
              card.layoutSizingHorizontal = 'FILL';
              pad(card, 'space/inset/md');
              card.strokes = [paint('color/border/default')];
              card.strokeAlign = 'INSIDE';
              bind(card, ['strokeWeight'], 'border/width/thin');
              corners(card, 'radius/container');
              card.fills = chosen(index) ? [paint('color/background/accent-subtle')] : [];
              const title = row('title');
              card.appendChild(title);
              title.layoutSizingHorizontal = 'FILL';
              const name = await text(values[0], 'label/md', 'color/text/default', 'value');
              title.appendChild(name);
              name.layoutSizingHorizontal = 'FILL';
              if (entry.selectable) title.appendChild(box(String(chosen(index))));
              for (const [column, words] of values.entries()) {
                if (column === 0) continue;
                const pair = row(columns[column].header, 'space/inline/md');
                card.appendChild(pair);
                pair.layoutSizingHorizontal = 'FILL';
                pair.primaryAxisAlignItems = 'SPACE_BETWEEN';
                pair.appendChild(await text(columns[column].header, 'body/md', 'color/text/muted', 'label'));
                pair.appendChild(await text(words, 'body/md', 'color/text/default', 'value'));
              }
            }
          }
        },
      })),
      page,
      `${PAGE.docs.summary} layout=table for wider screens, or compactLayout scroll; layout=stacked for the cards below the medium size class. Set the caption, each header's text and sort, and each cell's value; mark a selected row's cells selected. Draw a Spinner or an Empty state in place of the rows while loading or when there are none. ${PAGE.docs.link}`,
    );
    const keys = { caption: ensureOn(set, 'caption', 'TEXT', PAGE.sample.caption), showCaption: ensureOn(set, 'showCaption', 'BOOLEAN', true) };
    for (const component of set.children) component.findChild((node) => node.name === 'caption').componentPropertyReferences = { characters: keys.caption, visible: keys.showCaption };
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set, headSet, cellSet, boxSet);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const both = row('Wide and phone', 'space/8');
        both.counterAxisAlignItems = 'MIN';
        area.appendChild(both);
        both.appendChild(set.children.find((node) => node.name === variantName({ layout: 'table', selectable: true })).createInstance());
        both.appendChild(set.children.find((node) => node.name === variantName({ layout: 'stacked', selectable: false })).createInstance());
      }),
    );
  }
  // #end

  // #kinds bottomnavigation
  // Bottom navigation: a Bottom navigation item set for one place, and the
  // bar of exposed items sharing its width equally (0123). A place is a
  // size/icon/md Icon over a label/sm label, padded by space/inset/sm; current,
  // both are color/text/accent with the filled icon, else color/text/muted.
  // The bar is color/background/page with a border/width/thin line in
  // color/border/default above, drawn at size/overlay/sm. state is Figma's.
  // iOS and Android only.
  if (PAGE.kind === 'bottomnavigation') {
    column1.push(await docs());
    const iconSet = await setOn('Icon', 'Icon');
    const iconName = propertyKey(iconSet, 'name');
    const glyph = async (name, filled = false) => (await setOn('Icon', `Icons/${name}`)).children.find((node) => node.name === `filled=${filled}`);
    const ensureOn = (owner, name, type, defaultValue) => {
      const key = propertyKey(owner, name);
      if (key) {
        owner.editComponentProperty(key, { defaultValue });
        return key;
      }
      return owner.addComponentProperty(name, type, defaultValue);
    };
    const itemName = (entry) => `current=${entry.current}, state=${entry.state}`;
    const itemVariants = [];
    for (const current of [false, true]) {
      for (const state of ['default', 'pressed']) itemVariants.push({ current, state });
    }
    const first = PAGE.sample.items[0];
    const tabItem = await upsertSet(
      'Bottom navigation item',
      itemVariants.map((entry) => ({
        name: itemName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'CENTER';
          component.primaryAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/stack/xs');
          pad(component, 'space/inset/sm');
          bind(component, ['minHeight'], 'size/target/min');
          component.fills = entry.state === 'pressed' ? [paint('color/background/subtle/pressed')] : [];
          component.strokes = [];
          for (const extra of [...component.children]) extra.remove();
          const color = entry.current ? 'color/text/accent' : 'color/text/muted';
          const mark = iconSet.children.find((node) => node.name === 'size=md').createInstance();
          mark.name = 'icon';
          mark.setProperties({ [iconName]: (await glyph(first.glyph, entry.current)).id });
          for (const shape of mark.findAll((node) => node.name === 'glyph')) shape.fills = [paint(color)];
          component.appendChild(mark);
          mark.isExposedInstance = true;
          component.appendChild(await text(first.label, 'label/sm', color, 'label'));
        },
      })),
      page,
      `One place of Bottom navigation: set its label, icon and whether it is current from the Bottom navigation instance. Current places use the filled icon. state is Figma's. ${PAGE.docs.link}`,
    );
    const itemKeys = { label: ensureOn(tabItem, 'label', 'TEXT', first.label) };
    for (const component of tabItem.children) component.findChild((node) => node.name === 'label').componentPropertyReferences = { characters: itemKeys.label };
    arrangeRows(tabItem, 1);
    const find = (current) => tabItem.children.find((node) => node.name === itemName({ current, state: 'default' }));

    const variantName = (entry) => `places=${entry.places}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'AUTO';
          component.fills = [paint('color/background/page')];
          sideStroke(component, 'color/border/default', { Top: 'border/width/thin' });
          for (const extra of [...component.children]) extra.remove();
          const items = [];
          for (const [index, sample] of PAGE.sample.items.slice(0, entry.places).entries()) {
            const current = index === PAGE.sample.current;
            const item = find(current).createInstance();
            item.name = `item ${index + 1}`;
            item.setProperties({ [itemKeys.label]: sample.label });
            const mark = item.findOne((node) => node.type === 'INSTANCE' && node.name === 'icon');
            if (mark) mark.setProperties({ [iconName]: (await glyph(sample.glyph, current)).id });
            component.appendChild(item);
            item.layoutGrow = 1;
            items.push(item);
          }
          bind(component, ['width'], 'size/overlay/sm');
          component.counterAxisSizingMode = 'AUTO';
          for (const item of items) item.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} places picks how many. Set each place's label and icon, and which one is current. Write each href and the label in the handoff. Leave room for the home indicator. iOS and Android only. ${PAGE.docs.link}`,
    );
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set, tabItem);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        area.appendChild(set.defaultVariant.createInstance());
      }),
    );
  }
  // #end

  // #kinds sidenavigation
  // Side navigation: a Navigation item set for one place, a Navigation arrow
  // set for one that opens, and the column: a header, and an items slot of
  // Navigation items (0122, 0144). A place is at least size/control/md tall with
  // radius/control, a size/icon/md Icon and a label/md label; current, it is
  // color/background/accent-subtle with color/text/on-accent-subtle and the
  // filled icon. Level 2 starts past the icon, and level 3 space/inset/md
  // further in, through an indent frame. state is Figma's.
  if (PAGE.kind === 'sidenavigation') {
    column1.push(await docs());
    const iconSet = await setOn('Icon', 'Icon');
    const iconName = propertyKey(iconSet, 'name');
    const glyph = async (name, filled = false) => (await setOn('Icon', `Icons/${name}`)).children.find((node) => node.name === `filled=${filled}`);
    const ensureOn = (owner, name, type, defaultValue) => {
      const key = propertyKey(owner, name);
      if (key) {
        owner.editComponentProperty(key, { defaultValue });
        return key;
      }
      return owner.addComponentProperty(name, type, defaultValue);
    };
    const itemName = (entry) => `level=${entry.level}, current=${entry.current}, state=${entry.state}`;
    const looks = [
      { current: false, state: 'default' },
      { current: false, state: 'hover' },
      { current: false, state: 'focus' },
      { current: true, state: 'default' },
      { current: true, state: 'focus' },
    ];
    const itemVariants = [1, 2, 3].flatMap((level) => looks.map((look) => ({ level, ...look })));
    // Variants from before levels and the header take their new names first, so
    // instances of them keep their link.
    const renameVariants = (setName, rename) => {
      const old = page.findOne((node) => node.type === 'COMPONENT_SET' && node.name === setName);
      for (const component of old ? old.children : []) component.name = rename(component.name);
    };
    renameVariants('Navigation item', (name) => (name.includes('level=') ? name : `level=1, ${name}`));
    renameVariants(PAGE.name, (name) => (name.includes('header=') ? name : `${name}, header=false`));

    const expand = (await glyph('expand')).id;
    const arrows = await upsertSet(
      'Navigation arrow',
      [false, true].map((expanded) => ({
        name: `expanded=${expanded}`,
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.fills = [];
          clear(component);
          const mark = iconSet.children.find((node) => node.name === 'size=sm').createInstance();
          mark.name = 'icon';
          mark.setProperties({ [iconName]: expand });
          for (const shape of mark.findAll((node) => node.name === 'glyph')) shape.fills = [paint('color/text/default')];
          component.appendChild(mark);
          if (expanded) mark.rotation = 180;
        },
      })),
      page,
      `The arrow of a Navigation item that has places under it: expanded turns it. ${PAGE.docs.link}`,
    );
    arrangeRows(arrows, 1);

    const first = PAGE.sample.items[0];
    const navItem = await upsertSet(
      'Navigation item',
      itemVariants.map((entry) => ({
        name: itemName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'AUTO';
          component.resize(240, component.height);
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/sm');
          bind(component, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          bind(component, ['paddingLeft', 'paddingRight'], 'space/inset/md');
          bind(component, ['minHeight'], 'size/control/md');
          corners(component, 'radius/control');
          component.fills = entry.current ? [paint('color/background/accent-subtle')] : entry.state === 'hover' ? [paint('color/background/subtle/hover')] : [];
          component.strokes = [];
          for (const extra of [...component.children]) extra.remove();
          const color = entry.current ? 'color/text/on-accent-subtle' : 'color/text/default';
          if (entry.level === 1) {
            const mark = iconSet.children.find((node) => node.name === 'size=md').createInstance();
            mark.name = 'icon';
            mark.setProperties({ [iconName]: (await glyph(first.glyph, entry.current)).id });
            for (const shape of mark.findAll((node) => node.name === 'glyph')) shape.fills = [paint(color)];
            component.appendChild(mark);
            mark.isExposedInstance = true;
          } else {
            const indent = figma.createAutoLayout('HORIZONTAL', { name: 'indent' });
            indent.fills = [];
            if (entry.level === 3) bind(indent, ['paddingLeft'], 'space/inset/md');
            const space = figma.createFrame();
            space.name = 'icon width';
            space.fills = [];
            space.resize(resolved(variable('size/icon/md')), 1);
            indent.appendChild(space);
            bind(space, ['width'], 'size/icon/md');
            component.appendChild(indent);
          }
          const words = await text(first.label, 'label/md', color, 'label');
          component.appendChild(words);
          words.layoutSizingHorizontal = 'FILL';
          if (entry.level < 3) {
            const arrow = arrows.defaultVariant.createInstance();
            arrow.name = 'arrow';
            for (const shape of arrow.findAll((node) => node.name === 'glyph')) shape.fills = [paint(color)];
            component.appendChild(arrow);
            arrow.isExposedInstance = true;
          }
          if (entry.state === 'focus') {
            const ring = figma.createRectangle();
            ring.name = 'focus ring';
            component.appendChild(ring);
            ring.layoutPositioning = 'ABSOLUTE';
            ring.resize(component.width, component.height);
            ring.x = 0;
            ring.y = 0;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            corners(ring, 'radius/control');
          }
        },
      })),
      page,
      `One place of Side navigation, in its items slot: set its label, level and whether it is current. Main places have an icon, filled when current. showArrow is for a place with places under it: set expanded on the arrow. state is Figma's. ${PAGE.docs.link}`,
    );
    const itemKeys = { label: ensureOn(navItem, 'label', 'TEXT', first.label), showIcon: ensureOn(navItem, 'showIcon', 'BOOLEAN', true), showArrow: ensureOn(navItem, 'showArrow', 'BOOLEAN', false) };
    for (const component of navItem.children) {
      component.findChild((node) => node.name === 'label').componentPropertyReferences = { characters: itemKeys.label };
      for (const [layer, key] of [['icon', itemKeys.showIcon], ['arrow', itemKeys.showArrow]]) {
        const part = component.findChild((node) => node.name === layer);
        if (part) part.componentPropertyReferences = { visible: key };
      }
    }
    const find = (level, current, state = 'default') => navItem.children.find((node) => node.name === itemName({ level, current, state }));
    for (const level of [1, 2, 3]) {
      await find(level, false).setReactionsAsync([{ trigger: { type: 'ON_HOVER' }, actions: [{ type: 'NODE', destinationId: find(level, false, 'hover').id, navigation: 'CHANGE_TO', transition: null }] }]);
    }
    arrangeRows(navItem, 1);

    const avatars = await setOn('Avatar', 'Avatar');
    const avatarKey = propertyKey(avatars, 'initials');
    const variantName = (entry) => `icons=${entry.icons}, header=${entry.header}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(256, component.height);
          component.itemSpacing = 0;
          component.fills = [];
          component.strokes = [];
          for (const extra of component.children.filter((node) => node.type !== 'SLOT')) extra.remove();
          if (entry.header) {
            const header = column('header', 'space/stack/xs');
            component.insertChild(0, header);
            header.layoutSizingHorizontal = 'FILL';
            bind(header, ['paddingBottom'], 'space/stack/xs');
            sideStroke(header, 'color/border/default', { Bottom: 'border/width/thin' });
            const image = figma.createRectangle();
            image.name = 'image';
            image.resize(256, 128);
            image.fills = [paint('color/background/subtle')];
            image.lockAspectRatio();
            fillWidth(header, image);
            const identity = figma.createAutoLayout('HORIZONTAL', { name: 'identity' });
            identity.fills = [];
            identity.counterAxisAlignItems = 'CENTER';
            bind(identity, ['itemSpacing'], 'space/inline/md');
            pad(identity, 'space/inset/sm', 'space/inset/md');
            fillWidth(header, identity);
            const avatar = avatars.children.find((node) => node.name === 'shape=square, size=md').createInstance();
            avatar.name = 'avatar';
            avatar.setProperties({ [avatarKey]: PAGE.sample.initials });
            identity.appendChild(avatar);
            avatar.isExposedInstance = true;
            const words = fillWidth(identity, column('words', 'space/stack/xs'));
            await paragraph(words, PAGE.sample.title, 'label/lg', 'color/text/default', 'title');
            await paragraph(words, PAGE.sample.description, 'caption', 'color/text/muted', 'description');
          }
          let slot = component.findChild((node) => node.type === 'SLOT' && node.name === 'items');
          if (!slot) {
            slot = component.createSlot();
            slot.name = 'items';
          }
          slot.layoutMode = 'VERTICAL';
          slot.primaryAxisSizingMode = 'AUTO';
          slot.fills = [];
          bind(slot, ['itemSpacing'], 'space/stack/xs');
          if (entry.header) pad(slot, 'space/inset/sm');
          component.appendChild(slot);
          slot.layoutSizingHorizontal = 'FILL';
          clear(slot);
          // Indents are drawn past an icon, so the levels show with icons only.
          for (const sample of entry.header && entry.icons ? PAGE.sample.levels : PAGE.sample.items) {
            const current = sample.current === true;
            const level = sample.level ?? 1;
            const item = find(level, current).createInstance();
            item.name = sample.label;
            item.setProperties({ [itemKeys.label]: sample.label, [itemKeys.showIcon]: entry.icons, [itemKeys.showArrow]: sample.expanded !== undefined });
            const mark = level === 1 && item.findOne((node) => node.type === 'INSTANCE' && node.name === 'icon');
            if (mark) mark.setProperties({ [iconName]: (await glyph(sample.glyph, current)).id });
            const arrow = sample.expanded && item.findOne((node) => node.type === 'INSTANCE' && node.name === 'arrow');
            if (arrow) arrow.setProperties({ expanded: 'true' });
            slot.appendChild(item);
            item.layoutSizingHorizontal = 'FILL';
          }
        },
      })),
      page,
      `${PAGE.docs.summary} Put one Navigation item per row in the items slot, and set its level and which one is current. header=true shows what is selected: set its title, description, avatar and image fill. Write each href and the label in the handoff. ${PAGE.docs.link}`,
    );
    // Each new slot brings a property of its own, so all take the first.
    const slotKeys = Object.keys(set.componentPropertyDefinitions).filter((key) => set.componentPropertyDefinitions[key].type === 'SLOT');
    for (const component of set.children) component.findChild((node) => node.type === 'SLOT').componentPropertyReferences = { slotContentId: slotKeys[0] };
    for (const key of slotKeys.slice(1)) set.deleteComponentProperty(key);
    const oldToggle = propertyKey(set, 'showItem4');
    if (oldToggle) set.deleteComponentProperty(oldToggle);
    const keys = {
      title: ensureOn(set, 'title', 'TEXT', PAGE.sample.title),
      description: ensureOn(set, 'description', 'TEXT', PAGE.sample.description),
      showDescription: ensureOn(set, 'showDescription', 'BOOLEAN', true),
      showImage: ensureOn(set, 'showImage', 'BOOLEAN', true),
    };
    for (const component of set.children) {
      const header = component.findChild((node) => node.name === 'header');
      if (!header) continue;
      header.findOne((node) => node.name === 'title').componentPropertyReferences = { characters: keys.title };
      header.findOne((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
      header.findOne((node) => node.name === 'image').componentPropertyReferences = { visible: keys.showImage };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set, navItem, arrows);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        area.appendChild(set.defaultVariant.createInstance());
        area.appendChild(set.children.find((node) => node.name === variantName({ icons: true, header: true })).createInstance());
      }),
    );
  }
  // #end

  // #kinds topappbar
  // Top app bar: tertiary md Icon buttons with space/inset/sm around them on
  // color/background/page, a border/width/thin color/border/default line
  // below, and the title in heading/sm (0121). back is the back button;
  // action 1, action 2 and more show with their toggles. Drawn at
  // size/overlay/sm, a phone's width; the title fills what is left.
  if (PAGE.kind === 'topappbar') {
    column1.push(await docs());
    const iconButtons = await setOn('Icon button', 'Icon button');
    const glyph = async (name) => (await setOn('Icon', `Icons/${name}`)).defaultVariant;
    const iconKey = propertyKey(iconButtons, 'icon');
    const tertiary = iconButtons.children.find((node) => node.name === 'variant=tertiary, size=md, state=default, disabled=false, loading=false');
    const ensureOn = (owner, name, type, defaultValue) => {
      const key = propertyKey(owner, name);
      if (key) {
        owner.editComponentProperty(key, { defaultValue });
        return key;
      }
      return owner.addComponentProperty(name, type, defaultValue);
    };
    const button = async (name, icon) => {
      const node = tertiary.createInstance();
      node.name = name;
      node.setProperties({ [iconKey]: (await glyph(icon)).id });
      return node;
    };
    const variantName = (entry) => `back=${entry.back}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/xs');
          pad(component, 'space/inset/sm');
          component.fills = [paint('color/background/page')];
          sideStroke(component, 'color/border/default', { Bottom: 'border/width/thin' });
          for (const extra of [...component.children]) extra.remove();
          if (entry.back) component.appendChild(await button('back', 'back'));
          const title = await text(entry.back ? PAGE.sample.title : PAGE.sample.topTitle, 'heading/sm', 'color/text/default', 'title');
          component.appendChild(title);
          title.layoutSizingHorizontal = 'FILL';
          title.textTruncation = 'ENDING';
          title.maxLines = 1;
          // Without a back button, the title lines up with the page's content.
          if (!entry.back) bind(component, ['paddingLeft'], 'space/inset/md');
          const actions = [];
          for (const [index, icon] of PAGE.sample.actions.entries()) {
            const action = await button(`action ${index + 1}`, icon);
            component.appendChild(action);
            actions.push(action);
          }
          component.appendChild(await button('more', 'more'));
          bind(component, ['width'], 'size/overlay/sm');
          component.counterAxisSizingMode = 'AUTO';
          for (const action of actions) action.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} back shows the back button. Set the title; showAction1, showAction2 and showMore show the actions. Set each action's icon and write its label in the handoff. Leave room for the status bar on iOS and Android. ${PAGE.docs.link}`,
    );
    const keys = {
      title: ensureOn(set, 'title', 'TEXT', PAGE.sample.title),
      showAction1: ensureOn(set, 'showAction1', 'BOOLEAN', true),
      showAction2: ensureOn(set, 'showAction2', 'BOOLEAN', true),
      showMore: ensureOn(set, 'showMore', 'BOOLEAN', true),
    };
    for (const component of set.children) {
      component.findChild((node) => node.name === 'title').componentPropertyReferences = { characters: keys.title };
      component.findChild((node) => node.name === 'action 1').componentPropertyReferences = { visible: keys.showAction1 };
      component.findChild((node) => node.name === 'action 2').componentPropertyReferences = { visible: keys.showAction2 };
      component.findChild((node) => node.name === 'more').componentPropertyReferences = { visible: keys.showMore };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const top = set.children.find((node) => node.name === variantName({ back: false })).createInstance();
        top.setProperties({ [keys.title]: PAGE.sample.topTitle, [keys.showAction1]: false, [keys.showAction2]: false });
        area.appendChild(top);
        area.appendChild(set.children.find((node) => node.name === variantName({ back: true })).createInstance());
      }),
    );
  }
  // #end

  // #kinds pagination
  // Pagination: a Page set for one page, and the row of Previous, five
  // exposed Pages with gaps, and Next (0120). A page is at least
  // size/target/min square, radius/control, label/md; current, it is
  // color/background/accent with color/text/on-accent. layout is Figma's:
  // compact draws Previous and Next as arrows alone, as below the medium size
  // class. state is Figma's. Web only.
  if (PAGE.kind === 'pagination') {
    column1.push(await docs());
    const iconSet = await setOn('Icon', 'Icon');
    const iconName = propertyKey(iconSet, 'name');
    const glyph = async (name) => (await setOn('Icon', `Icons/${name}`)).defaultVariant;
    const ensureOn = (owner, name, type, defaultValue) => {
      const key = propertyKey(owner, name);
      if (key) {
        owner.editComponentProperty(key, { defaultValue });
        return key;
      }
      return owner.addComponentProperty(name, type, defaultValue);
    };
    const shape = (component) => {
      component.layoutMode = 'HORIZONTAL';
      component.primaryAxisSizingMode = 'AUTO';
      component.counterAxisSizingMode = 'AUTO';
      component.primaryAxisAlignItems = 'CENTER';
      component.counterAxisAlignItems = 'CENTER';
      bind(component, ['itemSpacing'], 'space/inline/xs');
      bind(component, ['paddingLeft', 'paddingRight'], 'space/inset/sm');
      bind(component, ['minWidth', 'minHeight'], 'size/target/min');
      corners(component, 'radius/control');
      component.strokes = [];
    };
    const ring = (component) => {
      const node = figma.createRectangle();
      node.name = 'focus ring';
      component.appendChild(node);
      node.layoutPositioning = 'ABSOLUTE';
      const thick = resolved(variable('border/width/thick'));
      const thin = resolved(variable('border/width/thin'));
      node.resize(component.width + 2 * (thick + thin), component.height + 2 * (thick + thin));
      node.x = -(thick + thin);
      node.y = -(thick + thin);
      node.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
      node.fills = [];
      node.strokes = [paint('color/border/focus')];
      node.strokeAlign = 'INSIDE';
      bind(node, ['strokeWeight'], 'border/width/thick');
      node.cornerRadius = resolved(variable('radius/control')) + thick + thin;
    };
    const pageName = (entry) => `current=${entry.current}, state=${entry.state}`;
    const pageVariants = [
      { current: false, state: 'default' },
      { current: false, state: 'hover' },
      { current: false, state: 'focus' },
      { current: true, state: 'default' },
      { current: true, state: 'focus' },
    ];
    const pageSet = await upsertSet(
      'Page',
      pageVariants.map((entry) => ({
        name: pageName(entry),
        build: async (component) => {
          shape(component);
          component.fills = entry.current ? [paint('color/background/accent')] : entry.state === 'hover' ? [paint('color/background/subtle/hover')] : [];
          component.clipsContent = false;
          for (const extra of [...component.children]) extra.remove();
          component.appendChild(await text('1', 'label/md', entry.current ? 'color/text/on-accent' : 'color/text/default', 'label'));
          if (entry.state === 'focus') ring(component);
        },
      })),
      page,
      `One page of Pagination: set its number and whether it is current from the Pagination instance. state is Figma's. ${PAGE.docs.link}`,
    );
    const pageLabel = ensureOn(pageSet, 'label', 'TEXT', '1');
    for (const component of pageSet.children) component.findChild((node) => node.name === 'label').componentPropertyReferences = { characters: pageLabel };
    const findPage = (current, state = 'default') => pageSet.children.find((node) => node.name === pageName({ current, state }));
    await findPage(false).setReactionsAsync([{ trigger: { type: 'ON_HOVER' }, actions: [{ type: 'NODE', destinationId: findPage(false, 'hover').id, navigation: 'CHANGE_TO', transition: null }] }]);
    arrangeRows(pageSet, 1);

    const step = async (component, name, words, icon, compact, disabled) => {
      const frame = figma.createAutoLayout('HORIZONTAL', { name });
      component.appendChild(frame);
      shape(frame);
      frame.fills = [];
      const color = disabled ? 'color/text/disabled' : 'color/text/default';
      const mark = iconSet.children.find((node) => node.name === 'size=sm').createInstance();
      mark.setProperties({ [iconName]: (await glyph(icon)).id });
      for (const part of mark.findAll((node) => node.name === 'glyph')) part.fills = [paint(color)];
      const label = await text(words, 'label/md', color, 'label');
      if (icon === 'previous') frame.appendChild(mark);
      if (!compact) frame.appendChild(label);
      else label.remove();
      if (icon === 'next') frame.appendChild(mark);
    };
    const variantName = (entry) => `layout=${entry.layout}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/xs');
          component.fills = [];
          component.strokes = [];
          component.clipsContent = false;
          const compact = entry.layout === 'compact';
          for (const extra of [...component.children]) extra.remove();
          await step(component, 'previous', 'Previous', 'previous', compact, false);
          const pages = [];
          for (const words of PAGE.sample.pages) {
            if (words === 'gap') {
              const gap = figma.createAutoLayout('HORIZONTAL', { name: 'gap' });
              component.appendChild(gap);
              gap.fills = [];
              gap.primaryAxisAlignItems = 'CENTER';
              bind(gap, ['minWidth'], 'size/target/min');
              gap.appendChild(await text('…', 'label/md', 'color/text/muted', 'label'));
              continue;
            }
            const item = findPage(words === PAGE.sample.current).createInstance();
            item.name = `page ${pages.length + 1}`;
            item.setProperties({ [pageLabel]: words });
            component.appendChild(item);
            pages.push(item);
          }
          await step(component, 'next', 'Next', 'next', compact, false);
          for (const item of pages) item.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} Set each page's number and which one is current; the last page's number is the count. layout is Figma's: compact draws Previous and Next as arrows alone. Write href and label in the handoff. Web only. ${PAGE.docs.link}`,
    );
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set, pageSet);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        for (const entry of PAGE.variants) area.appendChild(set.children.find((node) => node.name === variantName(entry)).createInstance());
      }),
    );
  }
  // #end

  // #kinds breadcrumbs
  // Breadcrumbs: exposed subtle Link instances, one per step above the page,
  // each followed by a size/icon/sm next Icon in color/text/muted, then the
  // current page in body/md and color/text/default (0119). levels is how many
  // steps come before the current page. showSiblings shows the size/icon/sm
  // expand Icon of a page that opens the pages at its level (0143). Web only.
  if (PAGE.kind === 'breadcrumbs') {
    column1.push(await docs());
    const links = await setOn('Link', 'Link');
    const iconSet = await setOn('Icon', 'Icon');
    const next = (await setOn('Icon', 'Icons/next')).defaultVariant;
    const expand = (await setOn('Icon', 'Icons/expand')).defaultVariant;
    const subtle = links.children.find((node) => node.name === 'variant=subtle, external=false, state=default');
    const linkText = propertyKey(links, 'children');
    const variantName = (entry) => `levels=${entry.levels}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/xs');
          component.fills = [];
          component.strokes = [];
          for (const extra of [...component.children]) extra.remove();
          const steps = [];
          for (const [index, words] of PAGE.sample.steps.slice(PAGE.sample.steps.length - entry.levels).entries()) {
            const step = subtle.createInstance();
            step.name = `step ${index + 1}`;
            step.setProperties({ [linkText]: words });
            component.appendChild(step);
            steps.push(step);
            const mark = iconSet.children.find((node) => node.name === 'size=sm').createInstance();
            mark.name = 'separator';
            mark.setProperties({ [propertyKey(iconSet, 'name')]: next.id });
            for (const shape of mark.findAll((node) => node.name === 'glyph')) shape.fills = [paint('color/text/muted')];
            component.appendChild(mark);
          }
          const here = figma.createAutoLayout('HORIZONTAL', { name: 'current page' });
          here.fills = [];
          here.counterAxisAlignItems = 'CENTER';
          bind(here, ['minHeight'], 'size/target/min');
          component.appendChild(here);
          here.appendChild(await text(PAGE.sample.current, 'body/md', 'color/text/default', 'current'));
          const arrow = iconSet.children.find((node) => node.name === 'size=sm').createInstance();
          arrow.name = 'siblings';
          arrow.setProperties({ [propertyKey(iconSet, 'name')]: expand.id });
          for (const shape of arrow.findAll((node) => node.name === 'glyph')) shape.fills = [paint('color/text/default')];
          here.appendChild(arrow);
          for (const step of steps) step.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} Pick how many levels come before the current page, then set each step's link text and the current page. showSiblings shows the arrow of a page that opens the others at its level: draw a Menu under it. Write each href in the handoff. Web only. ${PAGE.docs.link}`,
    );
    const currentKey = propertyKey(set, 'current') ?? set.addComponentProperty('current', 'TEXT', PAGE.sample.current);
    set.editComponentProperty(currentKey, { defaultValue: PAGE.sample.current });
    const siblingsKey = propertyKey(set, 'showSiblings') ?? set.addComponentProperty('showSiblings', 'BOOLEAN', false);
    for (const component of set.children) {
      component.findOne((node) => node.type === 'TEXT' && node.name === 'current').componentPropertyReferences = { characters: currentKey };
      component.findOne((node) => node.type === 'INSTANCE' && node.name === 'siblings').componentPropertyReferences = { visible: siblingsKey };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const headings = await setOn('Heading', 'Heading');
    column1.push(
      await prototype(async (area) => {
        const top = figma.createAutoLayout('VERTICAL', { name: 'Page top' });
        top.fills = [];
        bind(top, ['itemSpacing'], 'space/stack/sm');
        area.appendChild(top);
        top.appendChild(set.defaultVariant.createInstance());
        const title = headings.children.find((node) => node.name === 'size=xl').createInstance();
        title.setProperties({ [propertyKey(headings, 'children')]: PAGE.sample.current });
        top.appendChild(title);
      }),
    );
  }
  // #end

  // #kinds menu
  // Menu: a Menu item set for one action, and the open panel around four
  // exposed items (0118). The panel is Popover's: color/background/overlay,
  // a thin border, radius/container and elevation/overlay, padded by
  // space/inset/sm above and below. An item is at least size/target/min tall,
  // a size/icon/sm Icon and a label/md label; danger is color/text/danger.
  // current shows a confirm Icon after the label (0143). state is Figma's.
  if (PAGE.kind === 'menu') {
    column1.push(await docs());
    const iconSet = await setOn('Icon', 'Icon');
    const iconName = propertyKey(iconSet, 'name');
    const glyph = async (name) => (await setOn('Icon', `Icons/${name}`)).defaultVariant;
    const overlay = (await figma.getLocalEffectStylesAsync()).find((style) => style.name === 'elevation/overlay');
    if (!overlay) throw new Error('No elevation/overlay effect style: run the token sync first');
    const ensureOn = (owner, name, type, defaultValue) => {
      const key = propertyKey(owner, name);
      if (key) {
        owner.editComponentProperty(key, { defaultValue });
        return key;
      }
      return owner.addComponentProperty(name, type, defaultValue);
    };
    const itemName = (entry) => `state=${entry.state}, danger=${entry.danger}, disabled=${entry.disabled}`;
    const itemVariants = [];
    for (const danger of [false, true]) {
      for (const state of ['default', 'hover', 'focus']) itemVariants.push({ state, danger, disabled: false });
    }
    itemVariants.push({ state: 'default', danger: false, disabled: true });
    const first = PAGE.sample.items[0];
    const menuItem = await upsertSet(
      'Menu item',
      itemVariants.map((entry) => ({
        name: itemName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'AUTO';
          component.resize(240, component.height);
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/sm');
          bind(component, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          bind(component, ['paddingLeft', 'paddingRight'], 'space/inset/md');
          bind(component, ['minHeight'], 'size/target/min');
          component.fills = entry.state === 'default' || entry.disabled ? [] : [paint('color/background/subtle/hover')];
          component.strokes = [];
          for (const extra of [...component.children]) extra.remove();
          const color = entry.disabled ? 'color/text/disabled' : entry.danger ? 'color/text/danger' : 'color/text/default';
          const mark = iconSet.children.find((node) => node.name === 'size=sm').createInstance();
          mark.name = 'icon';
          mark.setProperties({ [iconName]: (await glyph(first.glyph)).id });
          for (const shape of mark.findAll((node) => node.name === 'glyph')) shape.fills = [paint(color)];
          component.appendChild(mark);
          mark.isExposedInstance = true;
          const words = await text(first.label, 'label/md', color, 'label');
          component.appendChild(words);
          words.layoutSizingHorizontal = 'FILL';
          const check = iconSet.children.find((node) => node.name === 'size=sm').createInstance();
          check.name = 'check';
          check.setProperties({ [iconName]: (await glyph('confirm')).id });
          for (const shape of check.findAll((node) => node.name === 'glyph')) shape.fills = [paint(color)];
          component.appendChild(check);
          if (entry.state === 'focus') {
            const ring = figma.createRectangle();
            ring.name = 'focus ring';
            component.appendChild(ring);
            ring.layoutPositioning = 'ABSOLUTE';
            ring.resize(component.width, component.height);
            ring.x = 0;
            ring.y = 0;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
          }
        },
      })),
      page,
      `One action of Menu: set its label, icon, current, danger and disabled from the Menu instance. state is Figma's. ${PAGE.docs.link}`,
    );
    const itemKeys = { label: ensureOn(menuItem, 'label', 'TEXT', first.label), showIcon: ensureOn(menuItem, 'showIcon', 'BOOLEAN', true), current: ensureOn(menuItem, 'current', 'BOOLEAN', false) };
    for (const component of menuItem.children) {
      component.findChild((node) => node.name === 'check').componentPropertyReferences = { visible: itemKeys.current };
      component.findChild((node) => node.name === 'label').componentPropertyReferences = { characters: itemKeys.label };
      component.findChild((node) => node.name === 'icon').componentPropertyReferences = { visible: itemKeys.showIcon };
    }
    const find = (entry) => menuItem.children.find((node) => node.name === itemName({ state: 'default', danger: false, disabled: false, ...entry }));
    await find({}).setReactionsAsync([{ trigger: { type: 'ON_HOVER' }, actions: [{ type: 'NODE', destinationId: find({ state: 'hover' }).id, navigation: 'CHANGE_TO', transition: null }] }]);
    arrangeRows(menuItem, 1);

    const variantName = (entry) => `icons=${entry.icons}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          bind(component, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          component.paddingLeft = 0;
          component.paddingRight = 0;
          component.fills = [paint('color/background/overlay')];
          component.strokes = [paint('color/border/default')];
          component.strokeAlign = 'INSIDE';
          bind(component, ['strokeWeight'], 'border/width/thin');
          corners(component, 'radius/container');
          await component.setEffectStyleIdAsync(overlay.id);
          component.clipsContent = true;
          const items = [];
          for (const [index, sample] of PAGE.sample.items.entries()) {
            const name = `item ${index + 1}`;
            const main = find({ danger: !!sample.danger, disabled: !!sample.disabled });
            let item = component.findChild((child) => child.type === 'INSTANCE' && child.name === name);
            if (item) item.swapComponent(main);
            else {
              item = main.createInstance();
              item.name = name;
            }
            const mark = item.findOne((node) => node.type === 'INSTANCE' && node.name === 'icon');
            if (mark) mark.setProperties({ [iconName]: (await glyph(sample.glyph)).id });
            item.setProperties({ [itemKeys.label]: sample.label, [itemKeys.showIcon]: entry.icons });
            items.push(item);
          }
          items.forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => !items.includes(node))) extra.remove();
          for (const item of items) item.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} Drawn open: place it under its Button or Icon button. Set each item's label, icon, current, danger and disabled; showItem3 and showItem4 show more. Write the label in the handoff. ${PAGE.docs.link}`,
    );
    const keys = { showItem3: ensureOn(set, 'showItem3', 'BOOLEAN', true), showItem4: ensureOn(set, 'showItem4', 'BOOLEAN', true) };
    for (const component of set.children) {
      component.findChild((node) => node.name === 'item 3').componentPropertyReferences = { visible: keys.showItem3 };
      component.findChild((node) => node.name === 'item 4').componentPropertyReferences = { visible: keys.showItem4 };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set, menuItem);
    propsFrame = await props(set);
    const iconButtons = await setOn('Icon button', 'Icon button');
    column1.push(
      await prototype(async (area) => {
        const stack = figma.createAutoLayout('VERTICAL', { name: PAGE.sample.trigger });
        stack.fills = [];
        bind(stack, ['itemSpacing'], 'space/stack/xs');
        area.appendChild(stack);
        const button = iconButtons.children.find((node) => node.name === 'variant=tertiary, size=md, state=default, disabled=false, loading=false').createInstance();
        button.setProperties({ [propertyKey(iconButtons, 'icon')]: (await glyph('more')).id });
        stack.appendChild(button);
        stack.appendChild(set.defaultVariant.createInstance());
      }),
    );
  }
  // #end

  // #kinds tabs
  // Tabs: a Tab set for one tab, and the row around four exposed Tab
  // instances over a content slot (0117). A tab is at least size/target/min
  // tall in label/md; selected, it is in color/text/accent over a bar of
  // border/width/thick in color/border/accent. state is Figma's.
  if (PAGE.kind === 'tabs') {
    column1.push(await docs());
    const textSet = await setOn('Text', 'Text');
    const ensureOn = (owner, name, type, defaultValue) => {
      const key = propertyKey(owner, name);
      if (key) {
        owner.editComponentProperty(key, { defaultValue });
        return key;
      }
      return owner.addComponentProperty(name, type, defaultValue);
    };
    const tabName = (entry) => `selected=${entry.selected}, state=${entry.state}, disabled=${entry.disabled}`;
    const tabVariants = [];
    for (const selected of [false, true]) {
      for (const state of ['default', 'hover', 'focus']) tabVariants.push({ selected, state, disabled: false });
    }
    tabVariants.push({ selected: false, state: 'default', disabled: true });
    const tab = await upsertSet(
      'Tab',
      tabVariants.map((entry) => ({
        name: tabName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.primaryAxisAlignItems = 'CENTER';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['paddingLeft', 'paddingRight'], 'space/inset/md');
          bind(component, ['minHeight'], 'size/target/min');
          component.fills = [];
          if (entry.selected) sideStroke(component, 'color/border/accent', { Bottom: 'border/width/thick' });
          else component.strokes = [];
          for (const extra of [...component.children]) extra.remove();
          const color = entry.disabled ? 'color/text/disabled' : entry.selected ? 'color/text/accent' : entry.state === 'hover' ? 'color/text/default' : 'color/text/muted';
          component.appendChild(await text(PAGE.sample.tabs[0], 'label/md', color, 'label'));
          if (entry.state === 'focus') {
            const ring = figma.createRectangle();
            ring.name = 'focus ring';
            component.appendChild(ring);
            ring.layoutPositioning = 'ABSOLUTE';
            ring.resize(component.width, component.height);
            ring.x = 0;
            ring.y = 0;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
          }
        },
      })),
      page,
      `One tab of Tabs: set its label, selected and disabled from the Tabs instance. state is Figma's. ${PAGE.docs.link}`,
    );
    const tabLabel = ensureOn(tab, 'label', 'TEXT', PAGE.sample.tabs[0]);
    for (const component of tab.children) component.findOne((node) => node.name === 'label').componentPropertyReferences = { characters: tabLabel };
    const find = (state, selected = false) => tab.children.find((node) => node.name === tabName({ selected, state, disabled: false }));
    const to = (state) => ({ type: 'NODE', destinationId: find(state).id, navigation: 'CHANGE_TO', transition: null });
    await find('default').setReactionsAsync([{ trigger: { type: 'ON_HOVER' }, actions: [to('hover')] }]);
    arrangeRows(tab, 1);

    const variantName = (entry) => `fitted=${entry.fitted}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          bind(component, ['itemSpacing'], 'space/stack/md');
          component.fills = [];
          component.strokes = [];
          let row = component.findChild((node) => node.name === 'tabs' && node.type === 'FRAME');
          if (!row) {
            row = figma.createAutoLayout('HORIZONTAL', { name: 'tabs' });
            component.appendChild(row);
          }
          row.fills = [];
          sideStroke(row, 'color/border/default', { Bottom: 'border/width/thin' });
          row.layoutSizingHorizontal = 'FILL';
          row.clipsContent = false;
          const items = [];
          for (const [index, words] of PAGE.sample.tabs.entries()) {
            const name = `tab ${index + 1}`;
            const main = index === 1 ? find('default', true) : tab.children.find((node) => node.name === tabName({ selected: false, state: 'default', disabled: index === 3 }));
            let item = row.findChild((child) => child.type === 'INSTANCE' && child.name === name);
            if (item) item.swapComponent(main);
            else {
              item = main.createInstance();
              item.name = name;
            }
            item.setProperties({ [tabLabel]: words });
            items.push(item);
          }
          items.forEach((node, index) => row.insertChild(index, node));
          for (const extra of row.children.filter((node) => !items.includes(node))) extra.remove();
          for (const item of items) item.layoutSizingHorizontal = entry.fitted ? 'FILL' : 'HUG';
          let content = component.findChild((node) => node.type === 'SLOT' && node.name === 'content');
          if (!content) {
            content = component.createSlot();
            content.name = 'content';
          }
          content.layoutMode = 'VERTICAL';
          content.primaryAxisSizingMode = 'AUTO';
          content.fills = [];
          clear(content);
          const words = textSet.defaultVariant.createInstance();
          words.setProperties({ [propertyKey(textSet, 'children')]: PAGE.sample.content });
          content.appendChild(words);
          [row, content].forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => node !== row && node !== content)) extra.remove();
          content.layoutSizingHorizontal = 'FILL';
          // Exposed, so a designer sets each tab from the row; only once inside it.
          for (const item of items) item.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} Set each tab's label and which one is selected; showTab3 and showTab4 show more. Put the selected tab's content in the slot. Write the label in the handoff. ${PAGE.docs.link}`,
    );
    const keys = { showTab3: ensureOn(set, 'showTab3', 'BOOLEAN', true), showTab4: ensureOn(set, 'showTab4', 'BOOLEAN', true) };
    for (const component of set.children) {
      const row = component.findChild((node) => node.name === 'tabs');
      row.findChild((node) => node.name === 'tab 3').componentPropertyReferences = { visible: keys.showTab3 };
      row.findChild((node) => node.name === 'tab 4').componentPropertyReferences = { visible: keys.showTab4 };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set, tab);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        area.appendChild(set.children.find((node) => node.name === variantName({ fitted: false })).createInstance());
        const phone = set.children.find((node) => node.name === variantName({ fitted: true })).createInstance();
        phone.setProperties({ [keys.showTab4]: false });
        area.appendChild(phone);
      }),
    );
  }
  // #end

  // #kinds list
  // List: one row (0116). A leading slot, a label/md title over a body/sm
  // description in muted, and a trailing slot, at least size/target/min tall.
  // pressable draws a row that is one link or button: hover and pressed tint
  // it, and focus draws the ring inside its edges. Stack one instance per item,
  // with Dividers between.
  if (PAGE.kind === 'list') {
    column1.push(await docs());
    const avatars = await setOn('Avatar', 'Avatar');
    const badges = await setOn('Badge', 'Badge');
    const dividers = await setOn('Divider', 'Divider');
    const [firstTitle, firstDescription, firstInitials] = PAGE.sample.rows[0];
    const variantName = (entry) => `pressable=${entry.pressable}, state=${entry.state}, disabled=${entry.disabled}`;
    const slotIn = (component, name) => {
      let slot = component.findChild((node) => node.type === 'SLOT' && node.name === name);
      if (!slot) {
        slot = component.createSlot();
        slot.name = name;
      }
      slot.layoutMode = 'HORIZONTAL';
      slot.primaryAxisSizingMode = 'AUTO';
      slot.counterAxisSizingMode = 'AUTO';
      slot.counterAxisAlignItems = 'CENTER';
      slot.fills = [];
      clear(slot);
      return slot;
    };
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'AUTO';
          component.resize(PAGE.width, component.height);
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/md');
          bind(component, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          bind(component, ['paddingLeft', 'paddingRight'], 'space/inset/md');
          bind(component, ['minHeight'], 'size/target/min');
          const tint = { hover: 'color/background/subtle/hover', pressed: 'color/background/subtle/pressed' }[entry.state];
          component.fills = tint && !entry.disabled ? [paint(tint)] : [];
          component.strokes = [];
          const leading = slotIn(component, 'leading');
          const avatar = avatars.defaultVariant.createInstance();
          avatar.setProperties({ [propertyKey(avatars, 'initials')]: firstInitials });
          leading.appendChild(avatar);
          for (const old of component.children.filter((node) => node.name === 'words')) old.remove();
          const words = figma.createAutoLayout('VERTICAL', { name: 'words' });
          words.fills = [];
          component.appendChild(words);
          words.layoutSizingHorizontal = 'FILL';
          await paragraph(words, firstTitle, 'label/md', entry.disabled ? 'color/text/disabled' : 'color/text/default', 'title');
          await paragraph(words, firstDescription, 'body/sm', entry.disabled ? 'color/text/disabled' : 'color/text/muted', 'description');
          const trailing = slotIn(component, 'trailing');
          const badge = badges.defaultVariant.createInstance();
          badge.setProperties({ [propertyKey(badges, 'label')]: PAGE.sample.trailing });
          trailing.appendChild(badge);
          const kept = [leading, words, trailing];
          let ring = component.findChild((node) => node.type === 'RECTANGLE' && node.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createRectangle();
              ring.name = 'focus ring';
              component.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            ring.resize(component.width, component.height);
            ring.x = 0;
            ring.y = 0;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            kept.push(ring);
          }
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          kept.forEach((node, index) => component.insertChild(index, node));
        },
      })),
      page,
      `${PAGE.docs.summary} One instance is one row: stack an instance per item with Dividers between, write the title and description, and fill or hide the leading and trailing slots. pressable draws a row that is one link or button: write its href in the handoff. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {
      title: ensure('title', 'TEXT', firstTitle),
      description: ensure('description', 'TEXT', firstDescription),
      showDescription: ensure('showDescription', 'BOOLEAN', true),
      showLeading: ensure('showLeading', 'BOOLEAN', true),
      showTrailing: ensure('showTrailing', 'BOOLEAN', true),
    };
    for (const component of set.children) {
      component.findOne((node) => node.name === 'title').componentPropertyReferences = { characters: keys.title };
      component.findOne((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
    }
    linkSlot(set, 'leading', keys.showLeading);
    linkSlot(set, 'trailing', keys.showTrailing);
    const find = (state) => set.children.find((node) => node.name === variantName({ pressable: true, state, disabled: false }));
    const to = (state) => ({ type: 'NODE', destinationId: find(state).id, navigation: 'CHANGE_TO', transition: null });
    await find('default').setReactionsAsync([{ trigger: { type: 'ON_HOVER' }, actions: [to('hover')] }]);
    await find('hover').setReactionsAsync([{ trigger: { type: 'ON_PRESS' }, actions: [to('pressed')] }]);
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const stack = figma.createAutoLayout('VERTICAL', { name: "Saturday's matches" });
        stack.fills = [];
        stack.counterAxisSizingMode = 'FIXED';
        stack.resize(PAGE.width, stack.height);
        area.appendChild(stack);
        for (const [index, [title, description, initials]] of PAGE.sample.rows.entries()) {
          if (index > 0) {
            const line = dividers.children.find((node) => node.name === 'orientation=horizontal').createInstance();
            stack.appendChild(line);
            line.layoutSizingHorizontal = 'FILL';
          }
          const row = find('default').createInstance();
          row.setProperties({ [keys.title]: title, [keys.description]: description, [keys.showTrailing]: index === 0 });
          const avatar = row.findOne((node) => node.type === 'INSTANCE' && node.mainComponent && node.mainComponent.parent === avatars);
          if (avatar) avatar.setProperties({ [propertyKey(avatars, 'initials')]: initials });
          stack.appendChild(row);
          row.layoutSizingHorizontal = 'FILL';
        }
      }),
    );
  }
  // #end

  // #kinds accordion
  // Accordion: one section (0115). A heading/xs title and the expand chevron
  // in color/text/muted, turned when expanded, over a line of
  // border/width/thin; the content slot shows when expanded. Stack one
  // instance per section.
  if (PAGE.kind === 'accordion') {
    column1.push(await docs());
    const iconSet = await setOn('Icon', 'Icon');
    const chevron = (await setOn('Icon', 'Icons/expand')).defaultVariant;
    const textSet = await setOn('Text', 'Text');
    const [firstTitle, firstBody] = PAGE.sample.sections[0];
    const variantName = (entry) => `expanded=${entry.expanded}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          component.fills = [];
          sideStroke(component, 'color/border/default', { Bottom: 'border/width/thin' });
          for (const extra of component.children.filter((node) => node.type !== 'SLOT')) extra.remove();
          const row = figma.createAutoLayout('HORIZONTAL', { name: 'title row' });
          row.fills = [];
          row.counterAxisAlignItems = 'CENTER';
          bind(row, ['itemSpacing'], 'space/inline/sm');
          bind(row, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          bind(row, ['minHeight'], 'size/target/min');
          component.insertChild(0, row);
          row.layoutSizingHorizontal = 'FILL';
          const title = await text(firstTitle, 'heading/xs', 'color/text/default', 'title');
          row.appendChild(title);
          title.layoutSizingHorizontal = 'FILL';
          const mark = iconSet.children.find((node) => node.name === 'size=md').createInstance();
          mark.name = 'chevron';
          mark.setProperties({ [propertyKey(iconSet, 'name')]: chevron.id });
          for (const shape of mark.findAll((node) => node.name === 'glyph')) shape.fills = [paint('color/text/muted')];
          row.appendChild(mark);
          if (entry.expanded) mark.rotation = 180;
          let content = component.findChild((node) => node.type === 'SLOT' && node.name === 'content');
          if (!content) {
            content = component.createSlot();
            content.name = 'content';
          }
          content.layoutMode = 'VERTICAL';
          content.primaryAxisSizingMode = 'AUTO';
          content.fills = [];
          bind(content, ['paddingBottom'], 'space/inset/md');
          clear(content);
          const words = textSet.defaultVariant.createInstance();
          words.setProperties({ [propertyKey(textSet, 'children')]: firstBody });
          content.appendChild(words);
          component.insertChild(1, content);
          content.layoutSizingHorizontal = 'FILL';
          content.visible = entry.expanded;
        },
      })),
      page,
      `${PAGE.docs.summary} One instance is one section: stack an instance per item, write the title, put the content in the slot and pick expanded. Write the heading level in the handoff. ${PAGE.docs.link}`,
    );
    const key = propertyKey(set, 'title') ?? set.addComponentProperty('title', 'TEXT', firstTitle);
    set.editComponentProperty(key, { defaultValue: firstTitle });
    for (const component of set.children) component.findOne((node) => node.name === 'title').componentPropertyReferences = { characters: key };
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const stack = figma.createAutoLayout('VERTICAL', { name: 'Event details' });
        stack.fills = [];
        sideStroke(stack, 'color/border/default', { Top: 'border/width/thin' });
        area.appendChild(stack);
        for (const [index, [title, body]] of PAGE.sample.sections.entries()) {
          const section = set.children.find((node) => node.name === variantName({ expanded: index === 1 })).createInstance();
          section.setProperties({ [key]: title });
          const slot = section.findOne((node) => node.type === 'SLOT' && node.name === 'content');
          const line = slot && slot.findOne((node) => node.type === 'INSTANCE');
          if (line) line.setProperties({ [propertyKey(textSet, 'children')]: body });
          stack.appendChild(section);
        }
      }),
    );
  }
  // #end

  // #kinds emptystate
  // Empty state: an exposed Icon at size/icon/xl in color/text/muted, a
  // heading/sm title, a body/md description in muted, and an action slot,
  // centered (0114). screen is Figma's: the width it is drawn at.
  if (PAGE.kind === 'emptystate') {
    column1.push(await docs());
    const iconSet = await setOn('Icon', 'Icon');
    const glyph = (await setOn('Icon', `Icons/${PAGE.sample.glyph}`)).defaultVariant;
    const buttons = await setOn('Button', 'Button');
    const variantName = (entry) => `screen=${entry.screen}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['width'], entry.width);
          bind(component, ['itemSpacing'], 'space/stack/md');
          pad(component, 'space/inset/lg');
          component.fills = [];
          component.strokes = [];
          for (const extra of component.children.filter((node) => node.type !== 'SLOT')) extra.remove();
          const mark = iconSet.children.find((node) => node.name === 'size=xl').createInstance();
          mark.name = 'icon';
          mark.setProperties({ [propertyKey(iconSet, 'name')]: glyph.id });
          for (const shape of mark.findAll((node) => node.name === 'glyph')) shape.fills = [paint('color/text/muted')];
          component.insertChild(0, mark);
          mark.isExposedInstance = true;
          const words = column('words', 'space/stack/xs');
          words.counterAxisAlignItems = 'CENTER';
          component.insertChild(1, words);
          words.layoutSizingHorizontal = 'FILL';
          const title = await paragraph(words, PAGE.sample.title, 'heading/sm', 'color/text/default', 'title');
          title.textAlignHorizontal = 'CENTER';
          const description = await paragraph(words, PAGE.sample.description, 'body/md', 'color/text/muted', 'description');
          description.textAlignHorizontal = 'CENTER';
          let action = component.findChild((node) => node.type === 'SLOT' && node.name === 'action');
          if (!action) {
            action = component.createSlot();
            action.name = 'action';
          }
          action.layoutMode = 'HORIZONTAL';
          action.primaryAxisSizingMode = 'AUTO';
          action.counterAxisSizingMode = 'AUTO';
          action.fills = [];
          clear(action);
          const button = buttons.children.find((node) => node.name === 'variant=secondary, size=md, state=default, disabled=false, loading=false').createInstance();
          button.setProperties({ [propertyKey(buttons, 'children')]: PAGE.sample.action });
          action.appendChild(button);
          component.insertChild(2, action);
        },
      })),
      page,
      `${PAGE.docs.summary} Write the title and description, swap the icon's name, and put one Button in the action slot or empty it. Write the heading level in the handoff. screen is Figma's. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {
      title: ensure('title', 'TEXT', PAGE.sample.title),
      description: ensure('description', 'TEXT', PAGE.sample.description),
      showDescription: ensure('showDescription', 'BOOLEAN', true),
      showIcon: ensure('showIcon', 'BOOLEAN', true),
    };
    for (const component of set.children) {
      component.findOne((node) => node.name === 'title').componentPropertyReferences = { characters: keys.title };
      component.findOne((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
      component.findChild((node) => node.name === 'icon').componentPropertyReferences = { visible: keys.showIcon };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        area.appendChild(set.children.find((node) => node.name === variantName({ screen: 'regular' })).createInstance());
      }),
    );
  }
  // #end

  // #kinds tag
  // Tag: Badge's subtle pill (0104) with the words, then a close icon for the
  // remove button (0113), shown by showRemove. Status tones draw their icon
  // first. Code's remove target reaches size/target/min past the icon. With
  // link, the forward arrow takes the status icon's place and there is no
  // remove button (0147).
  if (PAGE.kind === 'tag') {
    column1.push(await docs());
    const looks = { neutral: ['subtle', 'default'], accent: ['accent-subtle', 'on-accent-subtle'], live: ['subtle', 'live'] };
    const look = (entry) => looks[entry.tone] ?? [`${entry.tone}-subtle`, entry.tone];
    const glyphs = {};
    for (const [tone, name] of Object.entries(PAGE.glyphs)) glyphs[tone] = (await setOn('Icon', `Icons/${name}`)).defaultVariant;
    const cross = (await setOn('Icon', 'Icons/close')).defaultVariant;
    const arrow = (await setOn('Icon', 'Icons/forward')).defaultVariant;
    const variantName = (entry) => `tone=${entry.tone}, size=${entry.size}, link=${entry.link}`;
    // 0147 added link: the variants from before it become its false ones, so
    // the instances already placed keep their link.
    const before = page.findOne((node) => node.type === 'COMPONENT_SET' && node.name === PAGE.name);
    for (const child of before ? before.children : []) {
      if (!child.name.includes('link=')) child.name = `${child.name}, link=false`;
    }
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          const [background, words] = look(entry);
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/xs');
          bind(component, ['paddingLeft', 'paddingRight'], 'space/inline/sm');
          if (entry.size === 'md') bind(component, ['paddingTop', 'paddingBottom'], 'space/stack/xs');
          else {
            for (const field of ['paddingTop', 'paddingBottom']) component.setBoundVariable(field, null);
            component.paddingTop = 0;
            component.paddingBottom = 0;
          }
          corners(component, 'radius/pill');
          component.fills = [paint(`color/background/${background}`)];
          component.strokes = [];
          for (const extra of [...component.children]) extra.remove();
          const glyph = entry.link === 'true' ? arrow : glyphs[entry.tone];
          if (glyph) {
            const mark = glyph.createInstance();
            mark.name = 'icon';
            bind(mark, ['width', 'height'], 'size/icon/sm');
            mark.findOne((node) => node.name === 'glyph').fills = [paint(`color/text/${words}`)];
            component.appendChild(mark);
          }
          component.appendChild(await text(PAGE.sample.label, entry.size === 'sm' ? 'label/sm' : 'label/md', `color/text/${words}`, 'label'));
          if (entry.link === 'true') return;
          const remove = cross.createInstance();
          remove.name = 'remove';
          bind(remove, ['width', 'height'], 'size/icon/sm');
          remove.findOne((node) => node.name === 'glyph').fills = [paint(`color/text/${words}`)];
          component.appendChild(remove);
        },
      })),
      page,
      `${PAGE.docs.summary} Pick a tone and size, write the label and turn on showRemove for a filter. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = { label: ensure('label', 'TEXT', PAGE.sample.label), showRemove: ensure('showRemove', 'BOOLEAN', true) };
    for (const component of set.children) {
      component.findChild((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      const remove = component.findChild((node) => node.name === 'remove');
      if (remove) remove.componentPropertyReferences = { visible: keys.showRemove };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const results = figma.createAutoLayout('HORIZONTAL', { name: 'Results' });
        results.counterAxisAlignItems = 'CENTER';
        bind(results, ['itemSpacing'], 'space/inline/sm');
        results.fills = [];
        for (const [tone, words, link] of PAGE.sample.results) {
          const tag = set.children.find((node) => node.name === variantName({ tone, size: 'sm', link })).createInstance();
          tag.setProperties({ [keys.label]: words, ...(link === 'false' ? { [keys.showRemove]: false } : {}) });
          results.appendChild(tag);
        }
        area.appendChild(results);
        const row = figma.createAutoLayout('HORIZONTAL', { name: 'Filters' });
        row.counterAxisAlignItems = 'CENTER';
        bind(row, ['itemSpacing'], 'space/inline/sm');
        row.fills = [];
        for (const words of PAGE.sample.filters) {
          const tag = set.children.find((node) => node.name === variantName({ tone: 'neutral', size: 'md', link: 'false' })).createInstance();
          tag.setProperties({ [keys.label]: words });
          row.appendChild(tag);
        }
        area.appendChild(row);
      }),
    );
  }
  // #end

  // #kinds avatar
  // Avatar: a square of size/control, cut to radius/pill for people or
  // radius/control for crests (0112), with the initials in label text on
  // accent-subtle. A picture goes in as an image fill.
  if (PAGE.kind === 'avatar') {
    column1.push(await docs());
    const textSet = await setOn('Text', 'Text');
    const variantName = (entry) => `shape=${entry.shape}, size=${entry.size}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'FIXED';
          component.primaryAxisAlignItems = 'CENTER';
          component.counterAxisAlignItems = 'CENTER';
          const length = resolved(variable(`size/control/${entry.size}`));
          component.resize(length, length);
          bind(component, ['width', 'height'], `size/control/${entry.size}`);
          corners(component, entry.shape === 'circle' ? 'radius/pill' : 'radius/control');
          component.clipsContent = true;
          component.fills = [paint('color/background/accent-subtle')];
          component.strokes = [];
          for (const extra of [...component.children]) extra.remove();
          component.appendChild(await text(PAGE.sample.initials, `label/${entry.size}`, 'color/text/on-accent-subtle', 'initials'));
        },
      })),
      page,
      `${PAGE.docs.summary} Pick a shape and size and write the initials; for a picture, add an image fill and turn off the initials. Write the name in the handoff. ${PAGE.docs.link}`,
    );
    const key = propertyKey(set, 'initials') ?? set.addComponentProperty('initials', 'TEXT', PAGE.sample.initials);
    set.editComponentProperty(key, { defaultValue: PAGE.sample.initials });
    for (const component of set.children) component.findOne((node) => node.name === 'initials').componentPropertyReferences = { characters: key };
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        for (const [shape, initials, name] of [['circle', PAGE.sample.initials, PAGE.sample.name], ['square', PAGE.sample.crest, PAGE.sample.team]]) {
          const row = figma.createAutoLayout('HORIZONTAL', { name });
          row.fills = [];
          row.counterAxisAlignItems = 'CENTER';
          bind(row, ['itemSpacing'], 'space/inline/sm');
          area.appendChild(row);
          const avatar = set.children.find((node) => node.name === variantName({ shape, size: 'md' })).createInstance();
          avatar.setProperties({ [key]: initials });
          row.appendChild(avatar);
          const words = textSet.defaultVariant.createInstance();
          words.setProperties({ [propertyKey(textSet, 'children')]: name });
          row.appendChild(words);
        }
      }),
    );
  }
  // #end

  // #kinds divider
  // Divider: a line of border/width/thin in color/border/default (0111).
  // Horizontal, it fills the width of its parent; vertical, the height, at
  // least size/icon/md, as in code.
  if (PAGE.kind === 'divider') {
    column1.push(await docs());
    const textSet = await setOn('Text', 'Text');
    const variantName = (entry) => `orientation=${entry.orientation}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          for (const extra of [...component.children]) extra.remove();
          component.layoutMode = 'NONE';
          component.fills = [paint('color/border/default')];
          component.strokes = [];
          if (entry.orientation === 'horizontal') {
            component.resize(240, resolved(variable('border/width/thin')));
            bind(component, ['height'], 'border/width/thin');
          } else {
            component.resize(resolved(variable('border/width/thin')), resolved(variable('size/icon/md')));
            bind(component, ['width'], 'border/width/thin');
            bind(component, ['height'], 'size/icon/md');
          }
        },
      })),
      page,
      `${PAGE.docs.summary} Pick an orientation and set it to fill its parent: the width when horizontal, the height when vertical. Write decorative in the handoff when the line only draws. ${PAGE.docs.link}`,
    );
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        for (const entry of PAGE.variants) {
          const vertical = entry.orientation === 'vertical';
          const group = figma.createAutoLayout(vertical ? 'HORIZONTAL' : 'VERTICAL', { name: vertical ? 'Side by side' : 'Stacked' });
          group.fills = [];
          bind(group, ['itemSpacing'], 'space/stack/md');
          area.appendChild(group);
          const words = (characters) => {
            const line = textSet.defaultVariant.createInstance();
            line.setProperties({ [propertyKey(textSet, 'children')]: characters });
            group.appendChild(line);
          };
          words(PAGE.sample.before);
          const line = set.children.find((node) => node.name === variantName(entry)).createInstance();
          group.appendChild(line);
          if (vertical) line.layoutSizingVertical = 'FILL';
          else line.layoutSizingHorizontal = 'FILL';
          words(PAGE.sample.after);
        }
      }),
    );
  }
  // #end

  // #kinds sheet
  // Sheet: Dialog's panel docked to the bottom (0110), or to the start side as
  // tall as the screen (0157), with the corners away from its edge rounded and
  // no border along that edge. screen is Figma's: compact draws it on a
  // small phone, regular at its widest. The scrim is drawn by code.
  if (PAGE.kind === 'sheet') {
    column1.push(await docs());
    const modal = (await figma.getLocalEffectStylesAsync()).find((style) => style.name === 'elevation/modal');
    if (!modal) throw new Error('No elevation/modal effect style: run the token sync first');
    const buttons = await setOn('Button', 'Button');
    const iconButtons = await setOn('Icon button', 'Icon button');
    const textSet = await setOn('Text', 'Text');
    const cross = (await setOn('Icon', 'Icons/close')).defaultVariant;
    const quiet = iconButtons.children.find((node) => node.name === 'variant=tertiary, size=sm, state=default, disabled=false, loading=false');
    const buttonFor = (variant, label) => {
      const item = buttons.children.find((node) => node.name === `variant=${variant}, size=md, state=default, disabled=false, loading=false`).createInstance();
      item.setProperties({ [propertyKey(buttons, 'children')]: label });
      return item;
    };
    const slotIn = (parent, name, direction) => {
      let slot = parent.findChild((node) => node.type === 'SLOT' && node.name === name);
      if (!slot) {
        slot = parent.createSlot();
        slot.name = name;
      }
      slot.layoutMode = direction;
      slot.primaryAxisSizingMode = 'AUTO';
      slot.counterAxisSizingMode = 'AUTO';
      slot.fills = [];
      clear(slot);
      return slot;
    };
    const variantName = (entry) => `side=${entry.side}, screen=${entry.screen}`;
    // Sheets placed before side keep their link: their variants gain its name (0157).
    const old = page.findOne((node) => node.type === 'COMPONENT_SET' && node.name === PAGE.name);
    for (const component of old ? old.children : []) {
      if (!component.name.includes('side=')) component.name = `side=bottom, ${component.name}`;
    }
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          const sample = PAGE.sample;
          component.layoutMode = 'VERTICAL';
          const start = entry.side === 'start';
          component.counterAxisSizingMode = 'FIXED';
          // Before the width is bound: a resize would unbind it.
          if (start) component.resize(component.width, 640);
          bind(component, ['width'], entry.width);
          component.primaryAxisSizingMode = start ? 'FIXED' : 'AUTO';
          component.fills = [paint('color/background/modal')];
          component.strokes = [paint('color/border/default')];
          component.strokeAlign = 'INSIDE';
          if (start) {
            bind(component, ['strokeRightWeight'], 'border/width/thin');
            component.strokeTopWeight = 0;
            component.strokeLeftWeight = 0;
            bind(component, ['topRightRadius', 'bottomRightRadius'], 'radius/container');
            component.topLeftRadius = 0;
          } else {
            bind(component, ['strokeTopWeight', 'strokeLeftWeight', 'strokeRightWeight'], 'border/width/thin');
            bind(component, ['topLeftRadius', 'topRightRadius'], 'radius/container');
            component.bottomRightRadius = 0;
          }
          component.strokeBottomWeight = 0;
          component.bottomLeftRadius = 0;
          component.clipsContent = true;
          await component.setEffectStyleIdAsync(modal.id);
          for (const extra of component.children.filter((node) => node.type !== 'SLOT')) extra.remove();
          const header = figma.createAutoLayout('HORIZONTAL', { name: 'header' });
          header.fills = [];
          header.counterAxisAlignItems = 'MIN';
          bind(header, ['itemSpacing'], 'space/inline/sm');
          bind(header, ['paddingTop', 'paddingLeft'], 'space/inset/lg');
          bind(header, ['paddingBottom', 'paddingRight'], 'space/inset/sm');
          component.insertChild(0, header);
          header.layoutSizingHorizontal = 'FILL';
          const titles = column('titles', 'space/stack/xs');
          bind(titles, ['paddingTop'], 'space/stack/xs');
          header.appendChild(titles);
          titles.layoutSizingHorizontal = 'FILL';
          await paragraph(titles, sample.title, 'heading/sm', 'color/text/default', 'title');
          await paragraph(titles, sample.description, 'body/md', 'color/text/muted', 'description');
          const dismiss = quiet.createInstance();
          dismiss.name = 'close';
          dismiss.setProperties({ [propertyKey(iconButtons, 'icon')]: cross.id });
          header.appendChild(dismiss);
          const body = slotIn(component, 'children', 'VERTICAL');
          bind(body, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          bind(body, ['paddingLeft', 'paddingRight'], 'space/inset/lg');
          const line = textSet.defaultVariant.createInstance();
          line.setProperties({ [propertyKey(textSet, 'children')]: sample.body });
          body.appendChild(line);
          const actions = slotIn(component, 'actions', 'HORIZONTAL');
          actions.primaryAxisAlignItems = 'MAX';
          bind(actions, ['itemSpacing'], 'space/inline/sm');
          bind(actions, ['paddingLeft', 'paddingRight'], 'space/inset/lg');
          bind(actions, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          actions.appendChild(buttonFor('primary', sample.action));
          component.insertChild(1, body);
          component.insertChild(2, actions);
          body.layoutSizingHorizontal = 'FILL';
          if (start) body.layoutSizingVertical = 'FILL';
          actions.layoutSizingHorizontal = 'FILL';
          // The sample wraps at the sheet's width.
          line.layoutSizingHorizontal = 'FILL';
          const words = line.findOne((node) => node.type === 'TEXT');
          words.layoutSizingHorizontal = 'FILL';
          words.textAutoResize = 'HEIGHT';
        },
      })),
      page,
      `${PAGE.docs.summary} Write the title and description, put the content in the children slot and the Buttons in the actions slot, the main one last. Code docks it to the bottom of the screen, as wide as the screen up to size.overlay.md, or with side=start to the side, as tall as the screen: set its height to match. Code draws the scrim. screen is Figma's. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = { title: ensure('title', 'TEXT', PAGE.sample.title), description: ensure('description', 'TEXT', PAGE.sample.description), showDescription: ensure('showDescription', 'BOOLEAN', true) };
    for (const component of set.children) {
      component.findOne((node) => node.name === 'title').componentPropertyReferences = { characters: keys.title };
      component.findOne((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
    }
    // A variant added to the set brings slot properties of its own: every
    // variant shares the first of each, which placed Sheets already use.
    for (const name of ['children', 'actions']) {
      const [first, ...extra] = Object.keys(set.componentPropertyDefinitions).filter((key) => key.split('#')[0] === name);
      for (const component of set.children) component.findChild((node) => node.type === 'SLOT' && node.name === name).componentPropertyReferences = { slotContentId: first };
      for (const key of extra) set.deleteComponentProperty(key);
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const phone = set.children.find((node) => node.name === variantName({ side: 'bottom', screen: 'compact' })).createInstance();
        area.appendChild(phone);
      }),
    );
  }
  // #end

  // #kinds dialog
  // Dialog: the panel is the component, bound to the modal tokens (0109): a
  // header with the title, the description and a quiet close Icon button, then
  // the children and actions slots. An alertdialog's main action is danger.
  // The scrim is drawn by code.
  if (PAGE.kind === 'dialog') {
    column1.push(await docs());
    const modal = (await figma.getLocalEffectStylesAsync()).find((style) => style.name === 'elevation/modal');
    if (!modal) throw new Error('No elevation/modal effect style: run the token sync first');
    const buttons = await setOn('Button', 'Button');
    const iconButtons = await setOn('Icon button', 'Icon button');
    const textSet = await setOn('Text', 'Text');
    const cross = (await setOn('Icon', 'Icons/close')).defaultVariant;
    const quiet = iconButtons.children.find((node) => node.name === 'variant=tertiary, size=sm, state=default, disabled=false, loading=false');
    const buttonFor = (variant, label) => {
      const item = buttons.children.find((node) => node.name === `variant=${variant}, size=md, state=default, disabled=false, loading=false`).createInstance();
      item.setProperties({ [propertyKey(buttons, 'children')]: label });
      return item;
    };
    const slotIn = (parent, name, direction) => {
      let slot = parent.findChild((node) => node.type === 'SLOT' && node.name === name);
      if (!slot) {
        slot = parent.createSlot();
        slot.name = name;
      }
      slot.layoutMode = direction;
      slot.primaryAxisSizingMode = 'AUTO';
      slot.counterAxisSizingMode = 'AUTO';
      slot.fills = [];
      clear(slot);
      return slot;
    };
    const variantName = (entry) => `role=${entry.role}, size=${entry.size}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          const sample = PAGE.sample[entry.role];
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          bind(component, ['width'], `size/overlay/${entry.size}`);
          component.fills = [paint('color/background/modal')];
          component.strokes = [paint('color/border/default')];
          bind(component, ['strokeWeight'], 'border/width/thin');
          component.strokeAlign = 'INSIDE';
          corners(component, 'radius/container');
          component.clipsContent = true;
          await component.setEffectStyleIdAsync(modal.id);
          for (const extra of component.children.filter((node) => node.type !== 'SLOT')) extra.remove();
          const header = figma.createAutoLayout('HORIZONTAL', { name: 'header' });
          header.fills = [];
          header.counterAxisAlignItems = 'MIN';
          bind(header, ['itemSpacing'], 'space/inline/sm');
          bind(header, ['paddingTop', 'paddingLeft'], 'space/inset/lg');
          bind(header, ['paddingBottom', 'paddingRight'], 'space/inset/sm');
          component.insertChild(0, header);
          header.layoutSizingHorizontal = 'FILL';
          const titles = column('titles', 'space/stack/xs');
          bind(titles, ['paddingTop'], 'space/stack/xs');
          header.appendChild(titles);
          titles.layoutSizingHorizontal = 'FILL';
          await paragraph(titles, sample.title, 'heading/sm', 'color/text/default', 'title');
          await paragraph(titles, sample.description, 'body/md', 'color/text/muted', 'description');
          const dismiss = quiet.createInstance();
          dismiss.name = 'close';
          dismiss.setProperties({ [propertyKey(iconButtons, 'icon')]: cross.id });
          header.appendChild(dismiss);
          const body = slotIn(component, 'children', 'VERTICAL');
          bind(body, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          bind(body, ['paddingLeft', 'paddingRight'], 'space/inset/lg');
          const line = textSet.defaultVariant.createInstance();
          line.setProperties({ [propertyKey(textSet, 'children')]: sample.body });
          body.appendChild(line);
          const actions = slotIn(component, 'actions', 'HORIZONTAL');
          actions.primaryAxisAlignItems = 'MAX';
          bind(actions, ['itemSpacing'], 'space/inline/sm');
          bind(actions, ['paddingLeft', 'paddingRight', 'paddingBottom'], 'space/inset/lg');
          bind(actions, ['paddingTop'], 'space/inset/sm');
          actions.appendChild(buttonFor('secondary', sample.actions[0]));
          actions.appendChild(buttonFor(entry.role === 'alertdialog' ? 'danger' : 'primary', sample.actions[1]));
          component.insertChild(1, body);
          component.insertChild(2, actions);
          body.layoutSizingHorizontal = 'FILL';
          actions.layoutSizingHorizontal = 'FILL';
        },
      })),
      page,
      `${PAGE.docs.summary} Write the title and description, put the content in the children slot and the Buttons in the actions slot, the main one last. Code draws the scrim behind it. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = { title: ensure('title', 'TEXT', PAGE.sample.dialog.title), description: ensure('description', 'TEXT', PAGE.sample.dialog.description), showDescription: ensure('showDescription', 'BOOLEAN', true) };
    for (const component of set.children) {
      component.findOne((node) => node.name === 'title').componentPropertyReferences = { characters: keys.title };
      component.findOne((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (role, size) => set.children.find((node) => node.name === variantName({ role, size }));
    column1.push(
      await prototype(async (area) => {
        const row = figma.createAutoLayout('HORIZONTAL', { name: 'Dialogs' });
        row.fills = [];
        row.counterAxisAlignItems = 'MIN';
        bind(row, ['itemSpacing'], 'space/inline/lg');
        area.appendChild(row);
        row.appendChild(find('dialog', 'md').createInstance());
        const remove = find('alertdialog', 'sm').createInstance();
        remove.setProperties({ [keys.title]: PAGE.sample.alertdialog.title, [keys.description]: PAGE.sample.alertdialog.description });
        row.appendChild(remove);
      }),
    );
  }
  // #end

  // #kinds toast
  // Toast: Alert's raised surface with elevation/overlay (0108): the tone's
  // icon, the message, an exposed tertiary Button for the action and a quiet
  // close Icon button.
  if (PAGE.kind === 'toast') {
    column1.push(await docs());
    const overlay = (await figma.getLocalEffectStylesAsync()).find((style) => style.name === 'elevation/overlay');
    if (!overlay) throw new Error('No elevation/overlay effect style: run the token sync first');
    const glyphs = {};
    for (const [tone, name] of Object.entries(PAGE.glyphs)) glyphs[tone] = (await setOn('Icon', `Icons/${name}`)).defaultVariant;
    const cross = (await setOn('Icon', 'Icons/close')).defaultVariant;
    const iconButtons = await setOn('Icon button', 'Icon button');
    const quiet = iconButtons.children.find((node) => node.name === 'variant=tertiary, size=sm, state=default, disabled=false, loading=false');
    const buttons = await setOn('Button', 'Button');
    const tertiary = buttons.children.find((node) => node.name === 'variant=tertiary, size=sm, state=default, disabled=false, loading=false');
    const variantName = (entry) => `tone=${entry.tone}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.resize(PAGE.width, component.height);
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['paddingTop', 'paddingBottom', 'paddingRight'], 'space/inset/sm');
          bind(component, ['paddingLeft'], 'space/inset/md');
          bind(component, ['itemSpacing'], 'space/inline/sm');
          component.fills = [paint('color/background/raised')];
          component.strokes = [paint('color/border/default')];
          bind(component, ['strokeWeight'], 'border/width/thin');
          component.strokeAlign = 'INSIDE';
          corners(component, 'radius/container');
          await component.setEffectStyleIdAsync(overlay.id);
          let mark = component.findChild((child) => child.type === 'INSTANCE' && child.name === 'icon');
          if (!mark) {
            mark = glyphs[entry.tone].createInstance();
            mark.name = 'icon';
          }
          bind(mark, ['width', 'height'], 'size/icon/md');
          mark.findOne((node) => node.name === 'glyph').fills = [paint(`color/text/${entry.tone}`)];
          let message = component.findChild((child) => child.type === 'TEXT' && child.name === 'message');
          if (!message) message = await text(PAGE.sample.message, 'body/md', 'color/text/default', 'message');
          else message.componentPropertyReferences = {};
          let action = component.findChild((child) => child.type === 'INSTANCE' && child.name === 'action');
          if (!action) {
            action = tertiary.createInstance();
            action.name = 'action';
          }
          action.setProperties({ [propertyKey(buttons, 'children')]: PAGE.sample.action });
          let dismiss = component.findChild((child) => child.type === 'INSTANCE' && child.name === 'dismiss');
          if (!dismiss) {
            dismiss = quiet.createInstance();
            dismiss.name = 'dismiss';
          }
          dismiss.setProperties({ [propertyKey(iconButtons, 'icon')]: cross.id });
          const kept = [mark, message, action, dismiss];
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          message.layoutSizingHorizontal = 'FILL';
          message.textAutoResize = 'HEIGHT';
          action.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} Pick a tone, write the message, and turn on showAction for an action such as Undo. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = { message: ensure('message', 'TEXT', PAGE.sample.message), showAction: ensure('showAction', 'BOOLEAN', false) };
    for (const component of set.children) {
      component.findChild((node) => node.name === 'message').componentPropertyReferences = { characters: keys.message };
      component.findChild((node) => node.name === 'action').componentPropertyReferences = { visible: keys.showAction };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (tone) => set.children.find((node) => node.name === variantName({ tone }));
    column1.push(
      await prototype(async (area) => {
        const sent = find('success').createInstance();
        sent.setProperties({ [keys.message]: 'Scores sent' });
        area.appendChild(sent);
        const removed = find('info').createInstance();
        removed.setProperties({ [keys.message]: 'Match removed', [keys.showAction]: true });
        area.appendChild(removed);
      }),
    );
  }
  // #end

  // #kinds tooltip
  // Tooltip: its trigger, an exposed quiet Icon button, and a bubble of
  // body/sm on color/background/overlay above or below it (0107).
  if (PAGE.kind === 'tooltip') {
    column1.push(await docs());
    const overlay = (await figma.getLocalEffectStylesAsync()).find((style) => style.name === 'elevation/overlay');
    if (!overlay) throw new Error('No elevation/overlay effect style: run the token sync first');
    const iconButtons = await setOn('Icon button', 'Icon button');
    const quiet = iconButtons.children.find((node) => node.name === 'variant=tertiary, size=md, state=default, disabled=false, loading=false');
    const glyph = (await setOn('Icon', `Icons/${PAGE.sample.icon}`)).defaultVariant;
    const variantName = (entry) => `side=${entry.side}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'MIN';
          bind(component, ['itemSpacing'], 'space/stack/xs');
          component.fills = [];
          component.clipsContent = false;
          let bubble = component.findChild((child) => child.type === 'FRAME' && child.name === 'bubble');
          if (!bubble) bubble = figma.createAutoLayout('HORIZONTAL', { name: 'bubble' });
          pad(bubble, 'space/inset/sm');
          bubble.fills = [paint('color/background/overlay')];
          bubble.strokes = [paint('color/border/default')];
          bind(bubble, ['strokeWeight'], 'border/width/thin');
          bubble.strokeAlign = 'INSIDE';
          corners(bubble, 'radius/control');
          await bubble.setEffectStyleIdAsync(overlay.id);
          let words = bubble.findChild((child) => child.type === 'TEXT' && child.name === 'content');
          if (!words) {
            words = await text(PAGE.sample.content, 'body/sm', 'color/text/default', 'content');
            bubble.appendChild(words);
          } else words.componentPropertyReferences = {};
          let trigger = component.findChild((child) => child.type === 'INSTANCE' && child.name === 'trigger');
          if (!trigger) {
            trigger = quiet.createInstance();
            trigger.name = 'trigger';
          }
          trigger.setProperties({ [propertyKey(iconButtons, 'icon')]: glyph.id });
          const kept = entry.side === 'above' ? [bubble, trigger] : [trigger, bubble];
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          trigger.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} Swap the trigger's icon and write the content. Code places it above, or below when there is no room. ${PAGE.docs.link}`,
    );
    const key = propertyKey(set, 'content') ?? set.addComponentProperty('content', 'TEXT', PAGE.sample.content);
    set.editComponentProperty(key, { defaultValue: PAGE.sample.content });
    for (const component of set.children) component.findOne((node) => node.name === 'content').componentPropertyReferences = { characters: key };
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const row = figma.createAutoLayout('HORIZONTAL', { name: 'Match toolbar' });
        row.counterAxisAlignItems = 'MAX';
        bind(row, ['itemSpacing'], 'space/inline/sm');
        row.fills = [];
        const shown = set.children.find((node) => node.name === variantName({ side: 'above' })).createInstance();
        shown.setProperties({ [key]: 'Share the score' });
        const share = (await setOn('Icon', 'Icons/share')).defaultVariant;
        shown.findOne((node) => node.name === 'trigger').setProperties({ [propertyKey(iconButtons, 'icon')]: share.id });
        row.appendChild(shown);
        area.appendChild(row);
      }),
    );
  }
  // #end

  // #kinds alert
  // Alert: a raised surface with a thin color/border/default border and a
  // thick start edge in the tone's color (0106), the tone's icon, the title
  // and message, and a quiet close Icon button.
  if (PAGE.kind === 'alert') {
    column1.push(await docs());
    const thick = resolved(variable('border/width/thick'));
    const glyphs = {};
    for (const [tone, name] of Object.entries(PAGE.glyphs)) glyphs[tone] = (await setOn('Icon', `Icons/${name}`)).defaultVariant;
    const cross = (await setOn('Icon', 'Icons/close')).defaultVariant;
    const iconButtons = await setOn('Icon button', 'Icon button');
    const quiet = iconButtons.children.find((node) => node.name === 'variant=tertiary, size=sm, state=default, disabled=false, loading=false');
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const variantName = (entry) => `tone=${entry.tone}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.resize(PAGE.width, component.height);
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'MIN';
          pad(component, 'space/inset/md');
          bind(component, ['itemSpacing'], 'space/inline/sm');
          component.fills = [paint('color/background/raised')];
          // No stroke at the start, where the edge stands: a stroke draws over it.
          sideStroke(component, 'color/border/default', { Top: 'border/width/thin', Right: 'border/width/thin', Bottom: 'border/width/thin' });
          corners(component, 'radius/container');
          component.clipsContent = true;
          let edge = component.findChild((child) => child.type === 'RECTANGLE' && child.name === 'edge');
          if (!edge) {
            edge = figma.createRectangle();
            edge.name = 'edge';
          }
          edge.fills = [paint(`color/background/${entry.tone}`)];
          let mark = component.findChild((child) => child.type === 'INSTANCE' && child.name === 'icon');
          if (!mark) {
            mark = glyphs[entry.tone].createInstance();
            mark.name = 'icon';
          }
          bind(mark, ['width', 'height'], 'size/icon/md');
          mark.findOne((node) => node.name === 'glyph').fills = [paint(`color/text/${entry.tone}`)];
          let body = component.findChild((child) => child.type === 'FRAME' && child.name === 'body');
          if (!body) body = figma.createAutoLayout('VERTICAL', { name: 'body' });
          body.fills = [];
          bind(body, ['itemSpacing'], 'space/stack/xs');
          const title = await words(body, 'title', PAGE.sample.title, 'strong/md', 'color/text/default');
          const message = await words(body, 'message', PAGE.sample.message, 'body/md', 'color/text/default');
          [title, message].forEach((node, index) => body.insertChild(index, node));
          for (const extra of body.children.filter((node) => node !== title && node !== message)) extra.remove();
          let dismiss = component.findChild((child) => child.type === 'INSTANCE' && child.name === 'dismiss');
          if (!dismiss) {
            dismiss = quiet.createInstance();
            dismiss.name = 'dismiss';
          }
          dismiss.setProperties({ [propertyKey(iconButtons, 'icon')]: cross.id });
          const kept = [edge, mark, body, dismiss];
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          body.layoutSizingHorizontal = 'FILL';
          for (const node of [title, message]) {
            node.layoutSizingHorizontal = 'FILL';
            node.textAutoResize = 'HEIGHT';
          }
          edge.layoutPositioning = 'ABSOLUTE';
          edge.resize(thick, component.height);
          edge.x = 0;
          edge.y = 0;
          edge.constraints = { horizontal: 'MIN', vertical: 'STRETCH' };
        },
      })),
      page,
      `${PAGE.docs.summary} Pick a tone, write the title and message, and say in the handoff whether it is announced. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {
      title: ensure('title', 'TEXT', PAGE.sample.title),
      showTitle: ensure('showTitle', 'BOOLEAN', true),
      message: ensure('message', 'TEXT', PAGE.sample.message),
      showDismiss: ensure('showDismiss', 'BOOLEAN', false),
    };
    for (const component of set.children) {
      component.findOne((node) => node.name === 'title').componentPropertyReferences = { characters: keys.title, visible: keys.showTitle };
      component.findOne((node) => node.name === 'message').componentPropertyReferences = { characters: keys.message };
      component.findChild((node) => node.name === 'dismiss').componentPropertyReferences = { visible: keys.showDismiss };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (tone) => set.children.find((node) => node.name === variantName({ tone }));
    column1.push(
      await prototype(async (area) => {
        const saved = find('success').createInstance();
        saved.setProperties({ [keys.title]: 'Roster saved', [keys.message]: 'Twelve players are on the Hawks roster.', [keys.showDismiss]: true });
        area.appendChild(saved);
        const failed = find('danger').createInstance();
        failed.setProperties({ [keys.title]: 'Scores not sent', [keys.message]: 'Check your connection and try again.' });
        area.appendChild(failed);
      }),
    );
  }
  // #end

  // #kinds skeleton
  // Skeleton: still bones in color/background/subtle (0105). Text is three
  // body/md lines with bars of size/icon/sm, the last at 60%; block a
  // size/card/sm tall box; circle the size/icon/xl circle.
  if (PAGE.kind === 'skeleton') {
    column1.push(await docs());
    const body = textStyle('body/md');
    const lineHeight = body.lineHeight.unit === 'PIXELS' ? body.lineHeight.value : body.fontSize * 1.5;
    const bone = (parent, name, width, height, radius) => {
      let node = parent.findChild((child) => child.type === 'RECTANGLE' && child.name === name);
      if (!node) {
        node = figma.createRectangle();
        node.name = name;
      }
      node.resize(width, height);
      node.fills = [paint('color/background/subtle')];
      corners(node, radius);
      return node;
    };
    const variantName = (entry) => `shape=${entry.shape}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.fills = [];
          component.clipsContent = false;
          const kept = [];
          if (entry.shape === 'text') {
            component.layoutMode = 'VERTICAL';
            component.resize(PAGE.width, component.height);
            component.counterAxisSizingMode = 'FIXED';
            component.primaryAxisSizingMode = 'AUTO';
            component.itemSpacing = 0;
            for (const index of [0, 1, 2]) {
              let line = component.findChild((child) => child.type === 'FRAME' && child.name === `line ${index + 1}`);
              if (!line) line = figma.createAutoLayout('HORIZONTAL', { name: `line ${index + 1}` });
              line.fills = [];
              line.counterAxisAlignItems = 'CENTER';
              line.primaryAxisSizingMode = 'FIXED';
              line.counterAxisSizingMode = 'FIXED';
              line.resize(PAGE.width, lineHeight);
              const bar = bone(line, 'bar', index === 2 ? PAGE.width * 0.6 : PAGE.width, resolved(variable('size/icon/sm')), 'radius/control');
              line.appendChild(bar);
              kept.push(line);
            }
          } else if (entry.shape === 'block') {
            component.layoutMode = 'NONE';
            const height = resolved(variable('size/card/sm'));
            component.resize(PAGE.width, height);
            const box = bone(component, 'block', PAGE.width, height, 'radius/container');
            box.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            kept.push(box);
          } else {
            component.layoutMode = 'NONE';
            const length = resolved(variable('size/icon/xl'));
            component.resize(length, length);
            const circle = bone(component, 'circle', length, length, 'radius/pill');
            circle.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
            kept.push(circle);
          }
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const node of kept) if (component.layoutMode === 'NONE') { node.x = 0; node.y = 0; }
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
        },
      })),
      page,
      `${PAGE.docs.summary} Pick a shape and size it to the content it stands in for. ${PAGE.docs.link}`,
    );
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (shape) => set.children.find((node) => node.name === variantName({ shape }));
    column1.push(
      await prototype(async (area) => {
        for (let count = 0; count < 2; count += 1) {
          const row = figma.createAutoLayout('HORIZONTAL', { name: 'Loading match' });
          row.counterAxisAlignItems = 'CENTER';
          bind(row, ['itemSpacing'], 'space/inline/sm');
          row.fills = [];
          row.appendChild(find('circle').createInstance());
          row.appendChild(find('text').createInstance());
          area.appendChild(row);
        }
      }),
    );
  }
  // #end

  // #kinds badge
  // Badge: a pill of the tone's colors around its words (0104). Status tones
  // draw their icon before the words, hidden by showIcon. Solid neutral is
  // outlined in color/border/strong.
  if (PAGE.kind === 'badge') {
    column1.push(await docs());
    const looks = {
      subtle: { neutral: ['subtle', 'default'], accent: ['accent-subtle', 'on-accent-subtle'], live: ['subtle', 'live'] },
      solid: { neutral: ['subtle', 'default'] },
    };
    const look = (entry) => (looks[entry.variant][entry.tone] ?? (entry.variant === 'subtle' ? [`${entry.tone}-subtle`, entry.tone] : [entry.tone, `on-${entry.tone}`]));
    const glyphs = {};
    for (const [tone, name] of Object.entries(PAGE.glyphs)) glyphs[tone] = (await setOn('Icon', `Icons/${name}`)).defaultVariant;
    const variantName = (entry) => `tone=${entry.tone}, variant=${entry.variant}, size=${entry.size}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          const [background, words] = look(entry);
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/xs');
          bind(component, ['paddingLeft', 'paddingRight'], 'space/inline/sm');
          if (entry.size === 'md') bind(component, ['paddingTop', 'paddingBottom'], 'space/stack/xs');
          else {
            for (const field of ['paddingTop', 'paddingBottom']) component.setBoundVariable(field, null);
            component.paddingTop = 0;
            component.paddingBottom = 0;
          }
          corners(component, 'radius/pill');
          component.fills = [paint(`color/background/${background}`)];
          if (entry.variant === 'solid' && entry.tone === 'neutral') {
            component.strokes = [paint('color/border/strong')];
            bind(component, ['strokeWeight'], 'border/width/thin');
            component.strokeAlign = 'INSIDE';
          } else component.strokes = [];
          const kept = [];
          if (glyphs[entry.tone]) {
            let mark = component.findChild((child) => child.type === 'INSTANCE' && child.name === 'icon');
            if (!mark) {
              mark = glyphs[entry.tone].createInstance();
              mark.name = 'icon';
            }
            bind(mark, ['width', 'height'], 'size/icon/sm');
            mark.findOne((node) => node.name === 'glyph').fills = [paint(`color/text/${words}`)];
            kept.push(mark);
          }
          let label = component.findChild((child) => child.type === 'TEXT' && child.name === 'label');
          const style = entry.size === 'sm' ? 'label/sm' : 'label/md';
          if (!label) label = await text('Final', style, `color/text/${words}`, 'label');
          else label.componentPropertyReferences = {};
          await label.setTextStyleIdAsync(textStyle(style).id);
          label.fills = [paint(`color/text/${words}`)];
          kept.push(label);
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
        },
      })),
      page,
      `${PAGE.docs.summary} Pick a tone, variant and size and write the label. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = { label: ensure('label', 'TEXT', 'Final'), showIcon: ensure('showIcon', 'BOOLEAN', true) };
    for (const component of set.children) {
      component.findChild((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      const mark = component.findChild((node) => node.name === 'icon');
      if (mark) mark.componentPropertyReferences = { visible: keys.showIcon };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (entry) => set.children.find((node) => node.name === variantName({ variant: 'subtle', size: 'md', ...entry }));
    column1.push(
      await prototype(async (area) => {
        const row = figma.createAutoLayout('HORIZONTAL', { name: 'Match card badges' });
        row.counterAxisAlignItems = 'CENTER';
        bind(row, ['itemSpacing'], 'space/inline/sm');
        row.fills = [];
        for (const [entry, words] of [
          [{ tone: 'live', variant: 'solid' }, 'Live'],
          [{ tone: 'neutral' }, 'Final'],
          [{ tone: 'success', size: 'sm' }, 'Clinched'],
          [{ tone: 'accent', size: 'sm' }, 'Pool A'],
        ]) {
          const badge = find(entry).createInstance();
          badge.setProperties({ [keys.label]: words });
          row.appendChild(badge);
        }
        area.appendChild(row);
      }),
    );
  }
  // #end

  // #kinds progressbar
  // Progress bar: the label and the shown value on one row, the description,
  // then the bar (0103): half of size/icon/sm tall, a color/border/strong pill
  // filled with the accent to the variant's progress.
  if (PAGE.kind === 'progressbar') {
    column1.push(await docs());
    const bar = resolved(variable('size/icon/sm')) / 2;
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const variantName = (entry) => `progress=${entry.progress}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          bind(component, ['itemSpacing'], 'space/stack/xs');
          component.fills = [];
          component.clipsContent = false;
          let top = component.findChild((child) => child.type === 'FRAME' && child.name === 'top');
          if (!top) top = figma.createAutoLayout('HORIZONTAL', { name: 'top' });
          top.fills = [];
          top.primaryAxisAlignItems = 'SPACE_BETWEEN';
          top.counterAxisAlignItems = 'BASELINE';
          bind(top, ['itemSpacing'], 'space/inline/md');
          const label = await words(top, 'label', PAGE.sample.label, 'label/md', 'color/text/default');
          const shown = await words(top, 'shown', `${entry.progress}%`, 'body/md', 'color/text/default');
          [label, shown].forEach((node, index) => top.insertChild(index, node));
          for (const extra of top.children.filter((node) => node !== label && node !== shown)) extra.remove();
          const description = await words(component, 'description', PAGE.sample.description, 'body/sm', 'color/text/muted');
          let track = component.findChild((child) => child.type === 'FRAME' && child.name === 'track');
          if (!track) {
            track = figma.createFrame();
            track.name = 'track';
          }
          const kept = [top, description, track];
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          for (const node of kept) node.layoutSizingHorizontal = 'FILL';
          description.textAutoResize = 'HEIGHT';
          track.resize(PAGE.width, bar);
          track.layoutSizingHorizontal = 'FILL';
          track.clipsContent = true;
          corners(track, 'radius/pill');
          track.fills = [paint('color/border/strong')];
          let fill = track.findChild((child) => child.type === 'RECTANGLE' && child.name === 'fill');
          if (!fill) {
            fill = figma.createRectangle();
            fill.name = 'fill';
            track.appendChild(fill);
          }
          fill.visible = entry.progress > 0;
          fill.resize(Math.max(1, (PAGE.width * entry.progress) / 100), bar);
          fill.x = 0;
          fill.y = 0;
          fill.constraints = { horizontal: 'SCALE', vertical: 'STRETCH' };
          corners(fill, 'radius/pill');
          fill.fills = [paint('color/background/accent')];
          for (const extra of track.children.filter((node) => node !== fill)) extra.remove();
        },
      })),
      page,
      `${PAGE.docs.summary} Pick the progress and write the shown value; write max in the handoff. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {
      label: ensure('label', 'TEXT', PAGE.sample.label),
      shown: ensure('shown', 'TEXT', PAGE.sample.shown),
      description: ensure('description', 'TEXT', PAGE.sample.description),
      showDescription: ensure('showDescription', 'BOOLEAN', false),
    };
    for (const component of set.children) {
      component.findOne((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      component.findOne((node) => node.name === 'shown').componentPropertyReferences = { characters: keys.shown };
      component.findOne((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (progress) => set.children.find((node) => node.name === variantName({ progress }));
    column1.push(
      await prototype(async (area) => {
        const upload = find(75).createInstance();
        upload.setProperties({ [keys.shown]: '75%' });
        area.appendChild(upload);
        const played = find(25).createInstance();
        played.setProperties({ [keys.label]: 'Matches played', [keys.shown]: '2 of 8 matches', [keys.showDescription]: true });
        area.appendChild(played);
      }),
    );
  }
  // #end

  // #kinds spinner
  // Spinner: a ring of border/width/thick in color/text/accent, open at the
  // top as the code's border is (0102), at each size/icon size. Figma draws it
  // still; the code turns it.
  if (PAGE.kind === 'spinner') {
    column1.push(await docs());
    const thick = resolved(variable('border/width/thick'));
    const variantName = (entry) => `size=${entry.size}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          const length = resolved(variable(`size/icon/${entry.size}`));
          component.layoutMode = 'NONE';
          component.resize(length, length);
          bind(component, ['width', 'height'], `size/icon/${entry.size}`);
          component.fills = [];
          component.clipsContent = false;
          let ring = component.findChild((child) => child.type === 'ELLIPSE' && child.name === 'ring');
          if (!ring) {
            ring = figma.createEllipse();
            ring.name = 'ring';
            component.appendChild(ring);
          }
          ring.resize(length, length);
          ring.x = 0;
          ring.y = 0;
          ring.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
          // Angles run clockwise from the right: the gap is the top quarter.
          ring.arcData = { startingAngle: -Math.PI / 4, endingAngle: (5 * Math.PI) / 4, innerRadius: (length - 2 * thick) / length };
          ring.fills = [paint('color/text/accent')];
          for (const extra of component.children.filter((node) => node !== ring)) extra.remove();
        },
      })),
      page,
      `${PAGE.docs.summary} Pick a size; write the label, what is loading, in the handoff. ${PAGE.docs.link}`,
    );
    arrangeRows(set, 1);
    set.layoutMode = 'NONE';
    // One row: the sizes side by side.
    let x = 24;
    for (const child of set.children) {
      child.x = x;
      child.y = 24;
      x += child.width + 24;
    }
    set.resizeWithoutConstraints(x, 24 + Math.max(...set.children.map((child) => child.height)) + 24);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const card = figma.createAutoLayout('HORIZONTAL', { name: 'Loading standings' });
        card.counterAxisAlignItems = 'CENTER';
        bind(card, ['itemSpacing'], 'space/inline/sm');
        card.fills = [];
        card.appendChild(set.children.find((node) => node.name === variantName({ size: 'md' })).createInstance());
        card.appendChild(await text('Loading standings', 'body/md', 'color/text/muted', 'words'));
        area.appendChild(card);
        const page = figma.createAutoLayout('VERTICAL', { name: 'Loading a page' });
        page.counterAxisAlignItems = 'CENTER';
        page.fills = [];
        page.appendChild(set.children.find((node) => node.name === variantName({ size: 'xl' })).createInstance());
        area.appendChild(page);
        page.layoutSizingHorizontal = 'FILL';
      }),
    );
  }
  // #end

  // #kinds searchfield
  // Search field: the label, the description and a box like Text field's,
  // with the search icon, the text or placeholder, and the clear button while
  // there is text (0101).
  if (PAGE.kind === 'searchfield') {
    column1.push(await docs());
    const lens = (await setOn('Icon', 'Icons/search')).defaultVariant;
    const cross = (await setOn('Icon', 'Icons/close')).defaultVariant;
    const iconButtons = await setOn('Icon button', 'Icon button');
    const quiet = iconButtons.children.find((node) => node.name === 'variant=tertiary, size=sm, state=default, disabled=false, loading=false');
    const thin = resolved(variable('border/width/thin'));
    const thick = resolved(variable('border/width/thick'));
    const fieldName = (entry) => `size=${entry.size}, state=${entry.state}, filled=${entry.filled}, disabled=${entry.disabled}`;
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const row = (parent, name) => {
      let frame = parent.findChild((child) => child.type === 'FRAME' && child.name === name);
      if (!frame) frame = figma.createAutoLayout('HORIZONTAL', { name });
      frame.fills = [];
      return frame;
    };
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: fieldName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          bind(component, ['itemSpacing'], 'space/stack/xs');
          component.fills = [];
          component.clipsContent = false;
          const label = await words(component, 'label', PAGE.sample.label, 'label/md', 'color/text/default');
          const description = await words(component, 'description', PAGE.sample.description, 'body/sm', 'color/text/muted');
          const box = row(component, 'box');
          box.counterAxisAlignItems = 'CENTER';
          box.clipsContent = false;
          bind(box, ['minHeight'], `size/control/${entry.size}`);
          bind(box, ['itemSpacing'], 'space/inline/sm');
          const inset = entry.size === 'sm' ? 'space/inset/sm' : 'space/inset/md';
          const clearable = entry.filled && !entry.disabled;
          bind(box, ['paddingLeft'], inset);
          bind(box, ['paddingRight'], clearable ? 'space/inline/xs' : inset);
          box.paddingTop = 0;
          box.paddingBottom = 0;
          corners(box, 'radius/control');
          box.fills = [paint(entry.disabled ? 'color/background/disabled' : 'color/background/raised')];
          box.strokes = [paint(entry.disabled ? 'color/border/disabled' : 'color/border/strong')];
          box.strokeAlign = 'INSIDE';
          bind(box, ['strokeWeight'], 'border/width/thin');
          let mark = box.findChild((child) => child.type === 'INSTANCE' && child.name === 'icon');
          if (!mark) {
            mark = lens.createInstance();
            mark.name = 'icon';
          }
          bind(mark, ['width', 'height'], 'size/icon/md');
          mark.findOne((node) => node.name === 'glyph').fills = [paint(entry.disabled ? 'color/text/disabled' : 'color/text/muted')];
          const shown = entry.filled
            ? await words(box, 'value', PAGE.sample.value, 'body/md', entry.disabled ? 'color/text/disabled' : 'color/text/default')
            : await words(box, 'placeholder', PAGE.sample.placeholder, 'body/md', 'color/text/muted');
          const boxKept = [mark, shown];
          if (clearable) {
            let button = box.findChild((child) => child.type === 'INSTANCE' && child.name === 'clear');
            if (!button) {
              button = quiet.createInstance();
              button.name = 'clear';
            }
            button.setProperties({ [propertyKey(iconButtons, 'icon')]: cross.id });
            boxKept.push(button);
          }
          boxKept.forEach((node, index) => box.insertChild(index, node));
          shown.layoutGrow = 1;
          shown.textAutoResize = 'HEIGHT';
          shown.textTruncation = 'ENDING';
          shown.maxLines = 1;
          for (const extra of box.children.filter((node) => !boxKept.includes(node) && node.name !== 'focus ring')) extra.remove();
          const kept = [label, description, box];
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          for (const node of kept) node.layoutSizingHorizontal = 'FILL';
          label.textAutoResize = 'HEIGHT';
          description.textAutoResize = 'HEIGHT';
          let ring = box.findChild((child) => child.type === 'RECTANGLE' && child.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createRectangle();
              ring.name = 'focus ring';
              box.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            const out = thin + thick;
            ring.resize(box.width + 2 * out, box.height + 2 * out);
            ring.x = -out;
            ring.y = -out;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            ring.cornerRadius = resolved(variable('radius/control')) + out;
          }
          if (entry.state !== 'focus' && ring) ring.remove();
        },
      })),
      page,
      `${PAGE.docs.summary} Set the label and value or placeholder; filled shows text and the clear button, state draws focus. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {};
    for (const name of ['label', 'value', 'placeholder', 'description']) keys[name] = ensure(name, 'TEXT', PAGE.sample[name]);
    keys.showLabel = ensure('showLabel', 'BOOLEAN', true);
    keys.showDescription = ensure('showDescription', 'BOOLEAN', false);
    for (const component of set.children) {
      const at = (name) => component.findOne((node) => node.name === name);
      component.findChild((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label, visible: keys.showLabel };
      component.findChild((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
      const value = at('value');
      if (value) value.componentPropertyReferences = { characters: keys.value };
      const placeholder = at('placeholder');
      if (placeholder) placeholder.componentPropertyReferences = { characters: keys.placeholder };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (filled) => set.children.find((node) => node.name === fieldName({ size: 'md', state: 'default', filled, disabled: false }));
    column1.push(
      await prototype(async (area) => {
        const header = find(false).createInstance();
        header.setProperties({ [keys.showLabel]: false });
        area.appendChild(header);
        const typed = find(true).createInstance();
        typed.setProperties({ [keys.showDescription]: true });
        area.appendChild(typed);
      }),
    );
  }
  // #end

  // #kinds slider
  // Slider: the label and the value on one row, the description, then the
  // track (0100). The track is a quarter of size/icon/sm tall, filled with the
  // accent to the thumb, drawn at sample.fill; the thumb is size/icon/md,
  // raised, with a thick accent border. state is Figma's alone.
  if (PAGE.kind === 'slider') {
    column1.push(await docs());
    const thin = resolved(variable('border/width/thin'));
    const thick = resolved(variable('border/width/thick'));
    const knob = resolved(variable('size/icon/md'));
    const bar = resolved(variable('size/icon/sm')) / 4;
    const reach = resolved(variable('size/target/min'));
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const frameIn = (parent, name, direction) => {
      let frame = parent.findChild((child) => child.type === 'FRAME' && child.name === name);
      if (!frame) frame = figma.createAutoLayout(direction, { name });
      frame.fills = [];
      return frame;
    };
    const shape = (parent, type, name) => {
      let node = parent.findChild((child) => child.type === type && child.name === name);
      if (!node) {
        node = type === 'ELLIPSE' ? figma.createEllipse() : figma.createRectangle();
        node.name = name;
        parent.appendChild(node);
      }
      return node;
    };
    const variantName = (entry) => `state=${entry.state}, disabled=${entry.disabled}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          bind(component, ['itemSpacing'], 'space/stack/xs');
          component.fills = [];
          component.clipsContent = false;
          const top = frameIn(component, 'top', 'HORIZONTAL');
          top.primaryAxisAlignItems = 'SPACE_BETWEEN';
          top.counterAxisAlignItems = 'BASELINE';
          bind(top, ['itemSpacing'], 'space/inline/md');
          const label = await words(top, 'label', PAGE.sample.label, 'label/md', entry.disabled ? 'color/text/disabled' : 'color/text/default');
          const value = await words(top, 'value', PAGE.sample.value, 'body/md', entry.disabled ? 'color/text/muted' : 'color/text/default');
          [label, value].forEach((node, index) => top.insertChild(index, node));
          const description = await words(component, 'description', PAGE.sample.description, 'body/sm', 'color/text/muted');
          // The track: a frame as wide as the slider and size/target/min tall,
          // drawn without auto layout so the thumb can sit anywhere along it.
          let area = component.findChild((child) => child.type === 'FRAME' && child.name === 'track');
          if (!area) {
            area = figma.createFrame();
            area.name = 'track';
          }
          area.fills = [];
          area.clipsContent = false;
          const kept = [top, description, area];
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          for (const node of [top, description]) node.layoutSizingHorizontal = 'FILL';
          description.textAutoResize = 'HEIGHT';
          area.resize(PAGE.width, reach);
          area.layoutSizingHorizontal = 'FILL';
          const done = entry.disabled ? 'color/text/disabled' : 'color/background/accent';
          const rail = shape(area, 'RECTANGLE', 'rail');
          rail.resize(PAGE.width - knob, bar);
          rail.x = knob / 2;
          rail.y = (reach - bar) / 2;
          corners(rail, 'radius/pill');
          rail.fills = [paint(entry.disabled ? 'color/border/disabled' : 'color/border/strong')];
          const filled = shape(area, 'RECTANGLE', 'fill');
          filled.resize((PAGE.width - knob) * PAGE.sample.fill, bar);
          filled.x = knob / 2;
          filled.y = rail.y;
          corners(filled, 'radius/pill');
          filled.fills = [paint(done)];
          const thumb = shape(area, 'ELLIPSE', 'thumb');
          thumb.resize(knob, knob);
          thumb.x = (PAGE.width - knob) * PAGE.sample.fill;
          thumb.y = (reach - knob) / 2;
          thumb.fills = [paint('color/background/raised')];
          thumb.strokes = [paint(done)];
          thumb.strokeAlign = 'INSIDE';
          bind(thumb, ['strokeWeight'], 'border/width/thick');
          const parts = [rail, filled, thumb];
          if (entry.state === 'focus') {
            const ring = shape(area, 'ELLIPSE', 'focus ring');
            const out = thin + thick;
            ring.resize(knob + 2 * out, knob + 2 * out);
            ring.x = thumb.x - out;
            ring.y = thumb.y - out;
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            parts.push(ring);
          }
          parts.forEach((node, index) => area.insertChild(index, node));
          for (const extra of area.children.filter((node) => !parts.includes(node))) extra.remove();
          for (const node of parts) node.constraints = { horizontal: 'SCALE', vertical: 'CENTER' };
        },
      })),
      page,
      `${PAGE.docs.summary} Set the label and the shown value; state draws focus. Write min, max and step in the handoff. ${PAGE.docs.link}`,
    );
    const ensureOn = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {
      label: ensureOn('label', 'TEXT', PAGE.sample.label),
      value: ensureOn('value', 'TEXT', PAGE.sample.value),
      description: ensureOn('description', 'TEXT', PAGE.sample.description),
      showDescription: ensureOn('showDescription', 'BOOLEAN', false),
    };
    for (const component of set.children) {
      component.findOne((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      component.findOne((node) => node.name === 'value').componentPropertyReferences = { characters: keys.value };
      component.findOne((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const resting = set.children.find((node) => node.name === variantName({ state: 'default', disabled: false }));
    column1.push(
      await prototype(async (area) => {
        const pause = resting.createInstance();
        pause.setProperties({ [keys.showDescription]: true });
        area.appendChild(pause);
        const points = resting.createInstance();
        points.setProperties({ [keys.label]: 'Points to win a set', [keys.value]: '21' });
        area.appendChild(points);
      }),
    );
  }
  // #end

  // #kinds switch
  // Switch: the label, then the track at the end of the row (0099). The track
  // is size/icon/lg tall and twice as wide, a pill with a thick border; the
  // thumb is size/icon/sm, at the start when off and the end when on.
  if (PAGE.kind === 'switch') {
    column1.push(await docs());
    const thin = resolved(variable('border/width/thin'));
    const thick = resolved(variable('border/width/thick'));
    const tall = resolved(variable('size/icon/lg'));
    const knob = resolved(variable('size/icon/sm'));
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const frameIn = (parent, name, direction) => {
      let frame = parent.findChild((child) => child.type === 'FRAME' && child.name === name);
      if (!frame) frame = figma.createAutoLayout(direction, { name });
      frame.fills = [];
      return frame;
    };
    const variantName = (entry) => `checked=${entry.checked}, state=${entry.state}, disabled=${entry.disabled}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: variantName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'AUTO';
          component.resize(PAGE.width, component.height);
          component.counterAxisAlignItems = 'CENTER';
          bind(component, ['itemSpacing'], 'space/inline/md');
          bind(component, ['minHeight'], 'size/target/min');
          component.fills = [];
          component.clipsContent = false;
          const column = frameIn(component, 'text', 'VERTICAL');
          column.itemSpacing = 0;
          const label = await words(column, 'label', PAGE.sample.label, 'body/md', entry.disabled ? 'color/text/disabled' : 'color/text/default');
          const description = await words(column, 'description', PAGE.sample.description, 'body/sm', 'color/text/muted');
          [label, description].forEach((node, index) => column.insertChild(index, node));
          for (const extra of column.children.filter((node) => node !== label && node !== description)) extra.remove();
          const track = frameIn(component, 'track', 'HORIZONTAL');
          track.primaryAxisSizingMode = 'FIXED';
          track.counterAxisSizingMode = 'FIXED';
          track.resize(tall * 2, tall);
          track.counterAxisAlignItems = 'CENTER';
          track.primaryAxisAlignItems = entry.checked ? 'MAX' : 'MIN';
          track.paddingLeft = track.paddingRight = (tall - 2 * thick - knob) / 2;
          track.clipsContent = false;
          corners(track, 'radius/pill');
          const on = entry.checked && !entry.disabled;
          track.fills = [paint(entry.disabled ? 'color/background/disabled' : on ? 'color/background/accent' : 'color/background/raised')];
          track.strokes = [paint(entry.disabled ? 'color/border/disabled' : on ? 'color/border/accent' : 'color/border/strong')];
          track.strokeAlign = 'INSIDE';
          bind(track, ['strokeWeight'], 'border/width/thick');
          let thumb = track.findChild((child) => child.type === 'ELLIPSE' && child.name === 'thumb');
          if (!thumb) {
            thumb = figma.createEllipse();
            thumb.name = 'thumb';
            track.appendChild(thumb);
          }
          thumb.resize(knob, knob);
          thumb.fills = [paint(entry.disabled ? 'color/text/disabled' : on ? 'color/background/raised' : 'color/border/strong')];
          let ring = track.findChild((child) => child.type === 'FRAME' && child.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createFrame();
              ring.name = 'focus ring';
              track.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            const out = thin + thick;
            ring.resize(tall * 2 + 2 * out, tall + 2 * out);
            ring.x = -out;
            ring.y = -out;
            corners(ring, 'radius/pill');
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
          } else if (ring) ring.remove();
          for (const extra of track.children.filter((node) => node !== thumb && node !== ring)) extra.remove();
          [column, track].forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => node !== column && node !== track)) extra.remove();
          column.layoutSizingHorizontal = 'FILL';
          for (const node of [label, description]) {
            node.layoutSizingHorizontal = 'FILL';
            node.textAutoResize = 'HEIGHT';
          }
        },
      })),
      page,
      `${PAGE.docs.summary} Set the label; checked turns it on, state draws focus. ${PAGE.docs.link}`,
    );
    const ensureOn = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {
      label: ensureOn('label', 'TEXT', PAGE.sample.label),
      description: ensureOn('description', 'TEXT', PAGE.sample.description),
      showDescription: ensureOn('showDescription', 'BOOLEAN', false),
    };
    for (const component of set.children) {
      component.findOne((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      component.findOne((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (checked) => set.children.find((node) => node.name === variantName({ checked, state: 'default', disabled: false }));
    column1.push(
      await prototype(async (area) => {
        const live = find(true).createInstance();
        live.setProperties({ [keys.showDescription]: true });
        area.appendChild(live);
        const sound = find(false).createInstance();
        sound.setProperties({ [keys.label]: 'Play a sound at each point' });
        area.appendChild(sound);
      }),
    );
  }
  // #end

  // #kinds radiogroup
  // Radio group: a Radio set for one option, the circle and its label, and the
  // group around three exposed Radio instances, so a designer sets each
  // option's label and checked from the group (0098). The circle is
  // size/icon/md with a thick border; checked, an accent dot half its size.
  if (PAGE.kind === 'radiogroup') {
    column1.push(await docs());
    const errorGlyph = (await setOn('Icon', 'Icons/error')).defaultVariant;
    const thin = resolved(variable('border/width/thin'));
    const thick = resolved(variable('border/width/thick'));
    const square = resolved(variable('size/icon/md'));
    const line = textStyle('body/md').lineHeight;
    const lineHeight = line.unit === 'PIXELS' ? line.value : square;
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const frameIn = (parent, name, direction) => {
      let frame = parent.findChild((child) => child.type === 'FRAME' && child.name === name);
      if (!frame) frame = figma.createAutoLayout(direction, { name });
      frame.fills = [];
      return frame;
    };
    const errorRow = async (parent) => {
      const error = frameIn(parent, 'error', 'HORIZONTAL');
      bind(error, ['itemSpacing'], 'space/inline/xs');
      let mark = error.findChild((child) => child.type === 'INSTANCE' && child.name === 'icon');
      if (!mark) {
        mark = errorGlyph.createInstance();
        mark.name = 'icon';
      }
      bind(mark, ['width', 'height'], 'size/icon/sm');
      mark.findOne((node) => node.name === 'glyph').fills = [paint('color/text/danger')];
      const message = await words(error, 'message', PAGE.sample.error, 'body/sm', 'color/text/danger');
      [mark, message].forEach((node, index) => error.insertChild(index, node));
      return error;
    };

    // One option.
    const radioName = (entry) => `checked=${entry.checked}, state=${entry.state}, invalid=${entry.invalid}, disabled=${entry.disabled}`;
    const radioVariants = [];
    for (const checked of [false, true]) {
      for (const [state, invalid, disabled] of [['default', false, false], ['focus', false, false], ['default', true, false], ['focus', true, false], ['default', false, true]]) {
        radioVariants.push({ checked, state, invalid, disabled });
      }
    }
    const radio = await upsertSet(
      'Radio',
      radioVariants.map((entry) => ({
        name: radioName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.counterAxisAlignItems = 'MIN';
          bind(component, ['itemSpacing'], 'space/inline/sm');
          bind(component, ['minHeight'], 'size/target/min');
          component.fills = [];
          component.clipsContent = false;
          const control = frameIn(component, 'control', 'VERTICAL');
          control.clipsContent = false;
          control.paddingTop = (lineHeight - square) / 2;
          const circle = frameIn(control, 'circle', 'VERTICAL');
          circle.primaryAxisAlignItems = 'CENTER';
          circle.counterAxisAlignItems = 'CENTER';
          circle.primaryAxisSizingMode = 'FIXED';
          circle.counterAxisSizingMode = 'FIXED';
          bind(circle, ['width', 'height'], 'size/icon/md');
          circle.clipsContent = false;
          corners(circle, 'radius/pill');
          circle.fills = [paint(entry.disabled ? 'color/background/disabled' : 'color/background/raised')];
          circle.strokes = [paint(entry.disabled ? 'color/border/disabled' : entry.invalid ? 'color/border/danger' : entry.checked ? 'color/border/accent' : 'color/border/strong')];
          circle.strokeAlign = 'INSIDE';
          bind(circle, ['strokeWeight'], 'border/width/thick');
          let dot = circle.findChild((child) => child.type === 'ELLIPSE' && child.name === 'dot');
          if (entry.checked) {
            if (!dot) {
              dot = figma.createEllipse();
              dot.name = 'dot';
              circle.appendChild(dot);
            }
            dot.resize(square / 2, square / 2);
            dot.fills = [paint(entry.disabled ? 'color/text/disabled' : 'color/background/accent')];
          } else if (dot) dot.remove();
          let ring = circle.findChild((child) => child.type === 'ELLIPSE' && child.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createEllipse();
              ring.name = 'focus ring';
              circle.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            const out = thin + thick;
            ring.resize(square + 2 * out, square + 2 * out);
            ring.x = -out;
            ring.y = -out;
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
          } else if (ring) ring.remove();
          for (const extra of circle.children.filter((node) => node !== dot && node !== ring)) extra.remove();
          control.insertChild(0, circle);
          const column = frameIn(component, 'text', 'VERTICAL');
          column.itemSpacing = 0;
          const label = await words(column, 'label', PAGE.sample.option, 'body/md', entry.disabled ? 'color/text/disabled' : 'color/text/default');
          const description = await words(column, 'description', PAGE.sample.optionDescription, 'body/sm', 'color/text/muted');
          [label, description].forEach((node, index) => column.insertChild(index, node));
          for (const extra of column.children.filter((node) => node !== label && node !== description)) extra.remove();
          [control, column].forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => node !== control && node !== column)) extra.remove();
        },
      })),
      page,
      `One option of a Radio group: set label, check one per group. state draws focus. ${PAGE.docs.link}`,
    );
    const radioKeys = {};
    const ensureOn = (set, name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    radioKeys.label = ensureOn(radio, 'label', 'TEXT', PAGE.sample.option);
    radioKeys.description = ensureOn(radio, 'description', 'TEXT', PAGE.sample.optionDescription);
    radioKeys.showDescription = ensureOn(radio, 'showDescription', 'BOOLEAN', false);
    for (const component of radio.children) {
      component.findOne((node) => node.name === 'label').componentPropertyReferences = { characters: radioKeys.label };
      component.findOne((node) => node.name === 'description').componentPropertyReferences = { characters: radioKeys.description, visible: radioKeys.showDescription };
    }
    arrangeRows(radio, 1);
    const option = (entry) => radio.children.find((node) => node.name === radioName(entry));

    // The group.
    const groupName = (entry) => `direction=${entry.direction}, invalid=${entry.invalid}, disabled=${entry.disabled}`;
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: groupName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          bind(component, ['itemSpacing'], 'space/stack/xs');
          component.fills = [];
          component.clipsContent = false;
          const top = frameIn(component, 'label', 'HORIZONTAL');
          top.itemSpacing = 0;
          const label = await words(top, 'label', PAGE.sample.label, 'label/md', 'color/text/default');
          const star = await words(top, 'required', ' *', 'label/md', 'color/text/danger');
          [label, star].forEach((node, index) => top.insertChild(index, node));
          const description = await words(component, 'description', PAGE.sample.description, 'body/sm', 'color/text/muted');
          const list = frameIn(component, 'options', entry.direction === 'horizontal' ? 'HORIZONTAL' : 'VERTICAL');
          list.layoutMode = entry.direction === 'horizontal' ? 'HORIZONTAL' : 'VERTICAL';
          list.layoutWrap = entry.direction === 'horizontal' ? 'WRAP' : 'NO_WRAP';
          bind(list, ['itemSpacing'], entry.direction === 'horizontal' ? 'space/inline/lg' : 'space/stack/xs');
          const items = [];
          for (const [index, words] of PAGE.sample.options.entries()) {
            const name = `option ${index + 1}`;
            const main = option({ checked: index === 0, state: 'default', invalid: entry.invalid, disabled: entry.disabled });
            let item = list.findChild((child) => child.type === 'INSTANCE' && child.name === name);
            if (item) {
              item.visible = true;
              item.swapComponent(main);
            } else {
              item = main.createInstance();
              item.name = name;
            }
            item.setProperties({ [radioKeys.label]: words });
            items.push(item);
          }
          items.forEach((node, index) => list.insertChild(index, node));
          for (const extra of list.children.filter((node) => !items.includes(node))) extra.remove();
          const kept = [top, description, list];
          if (entry.invalid) kept.push(await errorRow(component));
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          // Exposed, so a designer sets each option from the group; only once inside it.
          for (const item of items) item.isExposedInstance = true;
          for (const node of kept.slice(1)) node.layoutSizingHorizontal = 'FILL';
          description.textAutoResize = 'HEIGHT';
          const message = component.findOne((node) => node.name === 'message');
          if (message) {
            message.layoutSizingHorizontal = 'FILL';
            message.textAutoResize = 'HEIGHT';
          }
        },
      })),
      page,
      `${PAGE.docs.summary} Set the label, then each option's label and which one is checked; showOption3 shows the third. invalid draws an error. ${PAGE.docs.link}`,
    );
    const keys = {};
    for (const name of ['label', 'description', 'error']) keys[name] = ensureOn(set, name, 'TEXT', PAGE.sample[name]);
    for (const name of ['required', 'showDescription']) keys[name] = ensureOn(set, name, 'BOOLEAN', false);
    keys.showOption3 = ensureOn(set, 'showOption3', 'BOOLEAN', true);
    for (const component of set.children) {
      const at = (name) => component.findOne((node) => node.name === name);
      at('label').findChild((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      at('required').componentPropertyReferences = { visible: keys.required };
      component.findChild((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
      at('options').findChild((node) => node.name === 'option 3').componentPropertyReferences = { visible: keys.showOption3 };
      const message = at('message');
      if (message) message.componentPropertyReferences = { characters: keys.error };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set, radio);
    propsFrame = await props(set);
    const find = (direction, invalid, disabled) => set.children.find((node) => node.name === groupName({ direction, invalid, disabled }));
    column1.push(
      await prototype(async (area) => {
        const division = find('vertical', false, false).createInstance();
        division.setProperties({ [keys.showDescription]: true });
        area.appendChild(division);
        const serve = find('horizontal', false, false).createInstance();
        serve.setProperties({ [keys.label]: 'Serves first', [keys.showOption3]: false });
        serve.findOne((node) => node.name === 'option 1').setProperties({ [radioKeys.label]: 'Home' });
        const away = serve.findOne((node) => node.name === 'option 2');
        away.setProperties({ [radioKeys.label]: 'Away' });
        area.appendChild(serve);
      }),
    );
  }
  // #end

  // #kinds checkbox
  // Checkbox: the box and the label on one row, the description and the error
  // under the label (0097). The box is size/icon/md square with a thick
  // border, filled with the accent and the confirm or mixed icon when checked
  // or mixed. Texts are unlinked while styled and linked again after.
  if (PAGE.kind === 'checkbox') {
    column1.push(await docs());
    const confirm = (await setOn('Icon', 'Icons/confirm')).defaultVariant;
    const dash = (await setOn('Icon', 'Icons/mixed')).defaultVariant;
    const errorGlyph = (await setOn('Icon', 'Icons/error')).defaultVariant;
    const thin = resolved(variable('border/width/thin'));
    const thick = resolved(variable('border/width/thick'));
    const square = resolved(variable('size/icon/md'));
    const line = textStyle('body/md').lineHeight;
    const lineHeight = line.unit === 'PIXELS' ? line.value : square;
    const fieldName = (entry) => `checked=${entry.checked}, state=${entry.state}, invalid=${entry.invalid}, disabled=${entry.disabled}`;
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const frameIn = (parent, name, direction) => {
      let frame = parent.findChild((child) => child.type === 'FRAME' && child.name === name);
      if (!frame) frame = figma.createAutoLayout(direction, { name });
      frame.fills = [];
      return frame;
    };
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: fieldName(entry),
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'FIXED';
          component.counterAxisSizingMode = 'AUTO';
          component.resize(PAGE.width, component.height);
          component.counterAxisAlignItems = 'MIN';
          bind(component, ['itemSpacing'], 'space/inline/sm');
          bind(component, ['minHeight'], 'size/target/min');
          component.fills = [];
          component.clipsContent = false;
          // The box, centered on the label's first line.
          const control = frameIn(component, 'control', 'VERTICAL');
          control.clipsContent = false;
          control.paddingTop = (lineHeight - square) / 2;
          const box = frameIn(control, 'box', 'VERTICAL');
          box.primaryAxisAlignItems = 'CENTER';
          box.counterAxisAlignItems = 'CENTER';
          box.primaryAxisSizingMode = 'FIXED';
          box.counterAxisSizingMode = 'FIXED';
          bind(box, ['width', 'height'], 'size/icon/md');
          box.clipsContent = false;
          box.cornerRadius = resolved(variable('radius/control')) / 2;
          const filled = entry.checked !== 'false';
          box.fills = [paint(entry.disabled ? 'color/background/disabled' : filled ? 'color/background/accent' : 'color/background/raised')];
          box.strokes = [paint(entry.disabled ? 'color/border/disabled' : entry.invalid ? 'color/border/danger' : filled ? 'color/border/accent' : 'color/border/strong')];
          box.strokeAlign = 'INSIDE';
          bind(box, ['strokeWeight'], 'border/width/thick');
          for (const old of box.children.filter((node) => node.type === 'INSTANCE')) old.remove();
          if (filled) {
            const mark = (entry.checked === 'mixed' ? dash : confirm).createInstance();
            mark.name = 'mark';
            box.appendChild(mark);
            bind(mark, ['width', 'height'], 'size/icon/sm');
            mark.findOne((node) => node.name === 'glyph').fills = [paint(entry.disabled ? 'color/text/disabled' : 'color/text/on-accent')];
          }
          let ring = box.findChild((child) => child.type === 'RECTANGLE' && child.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createRectangle();
              ring.name = 'focus ring';
              box.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            const out = thin + thick;
            ring.resize(square + 2 * out, square + 2 * out);
            ring.x = -out;
            ring.y = -out;
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            ring.cornerRadius = box.cornerRadius + out;
          } else if (ring) ring.remove();
          control.insertChild(0, box);
          // The label, description and error.
          const column = frameIn(component, 'text', 'VERTICAL');
          bind(column, ['itemSpacing'], 'space/stack/xs');
          const top = frameIn(column, 'label', 'HORIZONTAL');
          top.itemSpacing = 0;
          const label = await words(top, 'label', PAGE.sample.label, 'body/md', entry.disabled ? 'color/text/disabled' : 'color/text/default');
          const star = await words(top, 'required', ' *', 'body/md', 'color/text/danger');
          [label, star].forEach((node, index) => top.insertChild(index, node));
          const description = await words(column, 'description', PAGE.sample.description, 'body/sm', 'color/text/muted');
          const kept = [top, description];
          if (entry.invalid) {
            const error = frameIn(column, 'error', 'HORIZONTAL');
            bind(error, ['itemSpacing'], 'space/inline/xs');
            let mark = error.findChild((child) => child.type === 'INSTANCE' && child.name === 'icon');
            if (!mark) {
              mark = errorGlyph.createInstance();
              mark.name = 'icon';
            }
            bind(mark, ['width', 'height'], 'size/icon/sm');
            mark.findOne((node) => node.name === 'glyph').fills = [paint('color/text/danger')];
            const message = await words(error, 'message', PAGE.sample.error, 'body/sm', 'color/text/danger');
            [mark, message].forEach((node, index) => error.insertChild(index, node));
            kept.push(error);
          }
          kept.forEach((node, index) => column.insertChild(index, node));
          for (const extra of column.children.filter((node) => !kept.includes(node))) extra.remove();
          [control, column].forEach((node, index) => component.insertChild(index, node));
          for (const extra of component.children.filter((node) => node !== control && node !== column)) extra.remove();
          column.layoutGrow = 1;
          for (const node of kept.slice(1)) node.layoutSizingHorizontal = 'FILL';
          label.layoutGrow = 1;
          label.textAutoResize = 'HEIGHT';
          description.textAutoResize = 'HEIGHT';
          const message = column.findOne((node) => node.name === 'message');
          if (message) {
            message.layoutSizingHorizontal = 'FILL';
            message.textAutoResize = 'HEIGHT';
          }
        },
      })),
      page,
      `${PAGE.docs.summary} Set the label, choose checked, and turn on what it shows. state draws focus; invalid draws an error. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {};
    for (const name of ['label', 'description', 'error']) keys[name] = ensure(name, 'TEXT', PAGE.sample[name]);
    for (const name of ['required', 'showDescription']) keys[name] = ensure(name, 'BOOLEAN', false);
    keys.showLabel = ensure('showLabel', 'BOOLEAN', true);
    for (const component of set.children) {
      const at = (name) => component.findOne((node) => node.name === name);
      const top = at('label');
      top.componentPropertyReferences = { visible: keys.showLabel };
      top.findChild((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      at('required').componentPropertyReferences = { visible: keys.required };
      at('description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
      const message = at('message');
      if (message) message.componentPropertyReferences = { characters: keys.error };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (checked, state, invalid, disabled) => set.children.find((node) => node.name === fieldName({ checked, state, invalid, disabled }));
    await find('false', 'default', false, false).setReactionsAsync([
      { trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: find('true', 'default', false, false).id, navigation: 'CHANGE_TO', transition: null }] },
    ]);
    await find('true', 'default', false, false).setReactionsAsync([
      { trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: find('false', 'default', false, false).id, navigation: 'CHANGE_TO', transition: null }] },
    ]);
    column1.push(
      await prototype(async (area) => {
        const group = figma.createAutoLayout('VERTICAL', { name: 'Match days' });
        group.fills = [];
        bind(group, ['itemSpacing'], 'space/stack/xs');
        area.appendChild(group);
        for (const [checked, words, indent] of [['mixed', 'Both days', false], ['true', 'Saturday', true], ['false', 'Sunday', true]]) {
          const box = find(checked, 'default', false, false).createInstance();
          box.setProperties({ [keys.label]: words });
          if (indent) {
            const row = figma.createAutoLayout('HORIZONTAL', { name: words });
            row.fills = [];
            bind(row, ['paddingLeft'], 'space/inset/lg');
            group.appendChild(row);
            row.appendChild(box);
          } else group.appendChild(box);
        }
        const agree = find('false', 'default', true, false).createInstance();
        agree.setProperties({ [keys.label]: 'I agree to the tournament rules', [keys.required]: true });
        area.appendChild(agree);
      }),
    );
  }
  // #end

  // #kinds select,combobox,datepicker
  // Select: Text field's label, description, box and error, with the choice
  // and the expand icon in the box (0095). The open list is the browser's or
  // the phone's, so it is not drawn. As on Text field's page, texts are
  // unlinked while styled and linked again once every variant is built. Date
  // picker has the calendar button in place of the expand icon, and its
  // description always shows, as it holds the example (0142).
  if (PAGE.kind === 'select' || PAGE.kind === 'combobox' || PAGE.kind === 'datepicker') {
    column1.push(await docs());
    const dated = PAGE.kind === 'datepicker';
    const expand = dated ? null : (await setOn('Icon', 'Icons/expand')).defaultVariant;
    const iconButtons = dated ? await setOn('Icon button', 'Icon button') : null;
    const quiet = dated ? iconButtons.children.find((node) => node.name === 'variant=tertiary, size=sm, state=default, disabled=false, loading=false') : null;
    const iconButton = async (parent, name, icon) => {
      let button = parent.findChild((child) => child.type === 'INSTANCE' && child.name === name);
      if (!button) {
        button = quiet.createInstance();
        button.name = name;
      }
      button.setProperties({ [propertyKey(iconButtons, 'icon')]: (await setOn('Icon', `Icons/${icon}`)).defaultVariant.id });
      return button;
    };
    const errorGlyph = (await setOn('Icon', 'Icons/error')).defaultVariant;
    const thin = resolved(variable('border/width/thin'));
    const thick = resolved(variable('border/width/thick'));
    const fieldName = (entry) => `size=${entry.size}, state=${entry.state}, invalid=${entry.invalid}, disabled=${entry.disabled}`;
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const row = (parent, name) => {
      let frame = parent.findChild((child) => child.type === 'FRAME' && child.name === name);
      if (!frame) frame = figma.createAutoLayout('HORIZONTAL', { name });
      frame.fills = [];
      return frame;
    };
    const glyph = (parent, name, main, size, color) => {
      let mark = parent.findChild((child) => child.type === 'INSTANCE' && child.name === name);
      if (!mark) {
        mark = main.createInstance();
        mark.name = name;
      }
      bind(mark, ['width', 'height'], `size/icon/${size}`);
      mark.findOne((node) => node.name === 'glyph').fills = [paint(color)];
      return mark;
    };
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: fieldName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          bind(component, ['itemSpacing'], 'space/stack/xs');
          component.fills = [];
          component.clipsContent = false;
          const top = row(component, 'label');
          top.itemSpacing = 0;
          const label = await words(top, 'label', PAGE.sample.label, 'label/md', 'color/text/default');
          const star = await words(top, 'required', ' *', 'label/md', 'color/text/danger');
          [label, star].forEach((node, index) => top.insertChild(index, node));
          const description = await words(component, 'description', PAGE.sample.description, 'body/sm', 'color/text/muted');
          const box = row(component, 'box');
          box.counterAxisAlignItems = 'CENTER';
          box.clipsContent = false;
          bind(box, ['minHeight'], `size/control/${entry.size}`);
          bind(box, ['itemSpacing'], 'space/inline/sm');
          bind(box, ['paddingLeft', 'paddingRight'], entry.size === 'sm' ? 'space/inset/sm' : 'space/inset/md');
          box.paddingTop = 0;
          box.paddingBottom = 0;
          corners(box, 'radius/control');
          box.fills = [paint(entry.disabled ? 'color/background/disabled' : 'color/background/raised')];
          box.strokes = [paint(entry.disabled ? 'color/border/disabled' : entry.invalid ? 'color/border/danger' : 'color/border/strong')];
          box.strokeAlign = 'INSIDE';
          bind(box, ['strokeWeight'], entry.invalid ? 'border/width/thick' : 'border/width/thin');
          const value = await words(box, 'value', PAGE.sample.value, 'body/md', entry.disabled ? 'color/text/disabled' : 'color/text/default');
          const boxKept = [value];
          if (!dated) boxKept.push(glyph(box, 'expand', expand, 'md', entry.disabled ? 'color/text/disabled' : 'color/text/muted'));
          else if (!entry.disabled) {
            boxKept.push(await iconButton(box, 'calendar', 'date'));
            bind(box, ['paddingRight'], 'space/inline/xs');
          }
          boxKept.forEach((node, index) => box.insertChild(index, node));
          value.layoutGrow = 1;
          value.textAutoResize = 'HEIGHT';
          value.textTruncation = 'ENDING';
          value.maxLines = 1;
          for (const extra of box.children.filter((node) => !boxKept.includes(node) && node.name !== 'focus ring')) extra.remove();
          const kept = [top, description, box];
          if (entry.invalid) {
            const error = row(component, 'error');
            bind(error, ['itemSpacing'], 'space/inline/xs');
            const mark = glyph(error, 'icon', errorGlyph, 'sm', 'color/text/danger');
            const message = await words(error, 'message', PAGE.sample.error, 'body/sm', 'color/text/danger');
            [mark, message].forEach((node, index) => error.insertChild(index, node));
            for (const extra of error.children.filter((node) => node !== mark && node !== message)) extra.remove();
            kept.push(error);
          }
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const node of kept.slice(1)) node.layoutSizingHorizontal = 'FILL';
          description.textAutoResize = 'HEIGHT';
          const message = component.findOne((node) => node.name === 'message');
          if (message) {
            message.layoutSizingHorizontal = 'FILL';
            message.textAutoResize = 'HEIGHT';
          }
          let ring = box.findChild((child) => child.type === 'RECTANGLE' && child.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createRectangle();
              ring.name = 'focus ring';
              box.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            const out = thin + thick;
            ring.resize(box.width + 2 * out, box.height + 2 * out);
            ring.x = -out;
            ring.y = -out;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            ring.cornerRadius = resolved(variable('radius/control')) + out;
          }
          if (entry.state !== 'focus' && ring) ring.remove();
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
        },
      })),
      page,
      dated
        ? `${PAGE.docs.summary} Set the label, the date in value, and any help before the example in description. Write min and max in the handoff. state draws focus; invalid draws an error. ${PAGE.docs.link}`
        : `${PAGE.docs.summary} Set the label and the choice in value, turn on what the field shows, and write the options in the handoff. A placeholder is value in color/text/muted. state draws focus; invalid draws an error. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {};
    for (const name of ['label', 'value', 'description', 'error']) keys[name] = ensure(name, 'TEXT', PAGE.sample[name]);
    for (const name of dated ? ['required'] : ['required', 'showDescription']) keys[name] = ensure(name, 'BOOLEAN', false);
    for (const component of set.children) {
      const at = (name) => component.findOne((node) => node.name === name);
      at('label').findChild((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      at('required').componentPropertyReferences = { visible: keys.required };
      component.findChild((node) => node.name === 'description').componentPropertyReferences = dated ? { characters: keys.description } : { characters: keys.description, visible: keys.showDescription };
      at('value').componentPropertyReferences = { characters: keys.value };
      const message = at('message');
      if (message) message.componentPropertyReferences = { characters: keys.error };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (size, state, invalid, disabled) => set.children.find((node) => node.name === fieldName({ size, state, invalid, disabled }));
    await find('md', 'default', false, false).setReactionsAsync([
      { trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: find('md', 'focus', false, false).id, navigation: 'CHANGE_TO', transition: null }] },
    ]);
    const overlay = (await figma.getLocalEffectStylesAsync()).find((style) => style.name === 'elevation/overlay');
    if (!overlay) throw new Error('No elevation/overlay effect style: run the token sync first');
    // Date picker's prototype shows the web's calendar open under the field,
    // on the chosen day, with the days before min struck out (0142).
    if (dated) {
      column1.push(
        await prototype(async (area) => {
          const open = figma.createAutoLayout('VERTICAL', { name: 'Open' });
          open.fills = [];
          bind(open, ['itemSpacing'], 'space/stack/xs');
          area.appendChild(open);
          open.appendChild(find('md', 'default', false, false).createInstance());
          const panel = figma.createAutoLayout('VERTICAL', { name: 'calendar' });
          open.appendChild(panel);
          panel.layoutSizingHorizontal = 'FILL';
          bind(panel, ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight'], 'space/inset/md');
          bind(panel, ['itemSpacing'], 'space/stack/sm');
          panel.fills = [paint('color/background/overlay')];
          panel.strokes = [paint('color/border/default')];
          panel.strokeAlign = 'INSIDE';
          bind(panel, ['strokeWeight'], 'border/width/thin');
          corners(panel, 'radius/container');
          await panel.setEffectStyleIdAsync(overlay.id);
          const line = (parent, name) => {
            const frame = figma.createAutoLayout('HORIZONTAL', { name });
            parent.appendChild(frame);
            frame.fills = [];
            frame.layoutSizingHorizontal = 'FILL';
            frame.counterAxisAlignItems = 'CENTER';
            return frame;
          };
          const bar = line(panel, 'month');
          bar.primaryAxisAlignItems = 'SPACE_BETWEEN';
          bar.appendChild(await iconButton(bar, 'previous', 'previous'));
          bar.appendChild(await text(PAGE.sample.month, 'label/md', 'color/text/default', 'title'));
          bar.appendChild(await iconButton(bar, 'next', 'next'));
          const days = figma.createAutoLayout('VERTICAL', { name: 'days' });
          panel.appendChild(days);
          days.fills = [];
          days.layoutSizingHorizontal = 'FILL';
          const cell = async (parent, characters, style, color) => {
            const frame = line(parent, characters || 'empty');
            frame.primaryAxisAlignItems = 'CENTER';
            // An empty day holds an empty text, so its row is as tall as the others.
            frame.appendChild(await text(characters, style, color, 'day'));
            return frame;
          };
          const header = line(days, 'weekdays');
          for (const day of PAGE.sample.weekdays) await cell(header, day, 'caption', 'color/text/muted');
          for (const week of PAGE.sample.weeks) {
            const days7 = line(days, 'week');
            for (const day of week) {
              const chosen = day === PAGE.sample.chosen;
              const outside = day !== '' && Number(day) < PAGE.sample.first;
              const frame = await cell(days7, day, 'body/md', chosen ? 'color/text/on-accent' : outside ? 'color/text/disabled' : 'color/text/default');
              bind(frame, ['minHeight'], 'size/control/md');
              if (outside) frame.children[0].textDecoration = 'STRIKETHROUGH';
              if (chosen) {
                frame.fills = [paint('color/background/accent')];
                corners(frame, 'radius/control');
              }
            }
          }
        }),
      );
    // Combobox's prototype shows the list open under a focused field, narrowed
    // by what was typed, with the first match highlighted (0096).
    } else if (PAGE.kind === 'combobox') {
      column1.push(
        await prototype(async (area) => {
          const open = figma.createAutoLayout('VERTICAL', { name: 'Open, narrowed' });
          open.fills = [];
          bind(open, ['itemSpacing'], 'space/stack/xs');
          area.appendChild(open);
          const field = find('md', 'focus', false, false).createInstance();
          field.setProperties({ [keys.label]: PAGE.sample.label, [keys.value]: PAGE.sample.typed });
          open.appendChild(field);
          const panel = figma.createAutoLayout('VERTICAL', { name: 'list' });
          open.appendChild(panel);
          panel.layoutSizingHorizontal = 'FILL';
          bind(panel, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          panel.fills = [paint('color/background/overlay')];
          panel.strokes = [paint('color/border/default')];
          panel.strokeAlign = 'INSIDE';
          bind(panel, ['strokeWeight'], 'border/width/thin');
          corners(panel, 'radius/container');
          await panel.setEffectStyleIdAsync(overlay.id);
          for (const [index, words] of PAGE.sample.matches.entries()) {
            const option = figma.createAutoLayout('HORIZONTAL', { name: 'option' });
            panel.appendChild(option);
            option.layoutSizingHorizontal = 'FILL';
            option.counterAxisAlignItems = 'CENTER';
            bind(option, ['minHeight'], 'size/control/sm');
            bind(option, ['paddingLeft', 'paddingRight'], 'space/inset/md');
            option.fills = index === 0 ? [paint('color/background/subtle')] : [];
            if (index === 0) {
              option.strokes = [paint('color/border/focus')];
              option.strokeAlign = 'INSIDE';
              bind(option, ['strokeWeight'], 'border/width/thick');
            }
            option.appendChild(await text(words, 'body/md', 'color/text/default', 'label'));
          }
        }),
      );
    } else {
      column1.push(
        await prototype(async (area) => {
          const form = figma.createAutoLayout('VERTICAL', { name: 'Schedule a match' });
          form.fills = [];
          bind(form, ['itemSpacing'], 'space/stack/md');
          area.appendChild(form);
          for (const [invalid, properties, muted] of [
            [false, { [keys.label]: 'Division', [keys.value]: 'Open' }, false],
            [false, { [keys.label]: 'Court', [keys.value]: 'Choose a court', [keys.required]: true, [keys.showDescription]: true }, true],
            [true, { [keys.label]: 'Referee', [keys.value]: 'Choose a referee', [keys.required]: true, [keys.error]: 'Choose a referee for the match.' }, true],
          ]) {
            const field = find('md', 'default', invalid, false).createInstance();
            field.setProperties(properties);
            // A placeholder: value in color/text/muted, as a designer draws it.
            if (muted) field.findOne((node) => node.name === 'value').fills = [paint('color/text/muted')];
            form.appendChild(field);
          }
        }),
      );
    }
  }
  // #end

  // #kinds textarea
  // Text area: the label with its asterisk, the description, the box with its
  // lines of text, and the line under it with the error and the count (0094).
  // As on Text field's page, texts are unlinked while styled and linked again
  // once every variant is built, and hidden instances are shown while styled.
  if (PAGE.kind === 'textarea') {
    column1.push(await docs());
    const thin = resolved(variable('border/width/thin'));
    const thick = resolved(variable('border/width/thick'));
    const inset = resolved(variable('space/inset/sm'));
    const line = textStyle('body/md').lineHeight.value;
    const errorGlyph = (await setOn('Icon', 'Icons/error')).defaultVariant;
    const fieldName = (entry) => `state=${entry.state}, invalid=${entry.invalid}, disabled=${entry.disabled}`;
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const row = (parent, name) => {
      let frame = parent.findChild((child) => child.type === 'FRAME' && child.name === name);
      if (!frame) frame = figma.createAutoLayout('HORIZONTAL', { name });
      else frame.componentPropertyReferences = {};
      frame.fills = [];
      frame.visible = true;
      return frame;
    };
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: fieldName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          bind(component, ['itemSpacing'], 'space/stack/xs');
          component.fills = [];
          component.clipsContent = false;
          const top = row(component, 'label');
          top.itemSpacing = 0;
          const label = await words(top, 'label', PAGE.sample.label, 'label/md', 'color/text/default');
          const star = await words(top, 'required', ' *', 'label/md', 'color/text/danger');
          [label, star].forEach((node, index) => top.insertChild(index, node));
          const description = await words(component, 'description', PAGE.sample.description, 'body/sm', 'color/text/muted');
          const box = row(component, 'box');
          box.clipsContent = false;
          // rows lines of body/md and the padding: the empty field's height.
          box.minHeight = PAGE.rows * line + 2 * inset;
          bind(box, ['paddingTop', 'paddingBottom'], 'space/inset/sm');
          bind(box, ['paddingLeft', 'paddingRight'], 'space/inset/md');
          corners(box, 'radius/control');
          box.fills = [paint(entry.disabled ? 'color/background/disabled' : 'color/background/raised')];
          box.strokes = [paint(entry.disabled ? 'color/border/disabled' : entry.invalid ? 'color/border/danger' : 'color/border/strong')];
          box.strokeAlign = 'INSIDE';
          bind(box, ['strokeWeight'], entry.invalid ? 'border/width/thick' : 'border/width/thin');
          const value = await words(box, 'value', PAGE.sample.value, 'body/md', entry.disabled ? 'color/text/disabled' : 'color/text/default');
          const boxKept = [value];
          box.insertChild(0, value);
          for (const extra of box.children.filter((node) => !boxKept.includes(node) && node.name !== 'focus ring')) extra.remove();
          // The line under the box: the error, when invalid, and the count at its end.
          const under = row(component, 'under');
          bind(under, ['itemSpacing'], 'space/inline/md');
          const underKept = [];
          if (entry.invalid) {
            const error = row(under, 'error');
            bind(error, ['itemSpacing'], 'space/inline/xs');
            let mark = error.findChild((child) => child.type === 'INSTANCE' && child.name === 'icon');
            if (!mark) {
              mark = errorGlyph.createInstance();
              mark.name = 'icon';
            }
            bind(mark, ['width', 'height'], 'size/icon/sm');
            mark.findOne((node) => node.name === 'glyph').fills = [paint('color/text/danger')];
            const message = await words(error, 'message', PAGE.sample.error, 'body/sm', 'color/text/danger');
            [mark, message].forEach((node, index) => error.insertChild(index, node));
            for (const extra of error.children.filter((node) => node !== mark && node !== message)) extra.remove();
            underKept.push(error);
          }
          const count = await words(under, 'count', PAGE.sample.count, 'body/sm', entry.disabled ? 'color/text/disabled' : 'color/text/muted');
          underKept.push(count);
          underKept.forEach((node, index) => under.insertChild(index, node));
          for (const extra of under.children.filter((node) => !underKept.includes(node))) extra.remove();
          const kept = [top, description, box, under];
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const node of kept.slice(1)) node.layoutSizingHorizontal = 'FILL';
          description.textAutoResize = 'HEIGHT';
          value.layoutSizingHorizontal = 'FILL';
          value.textAutoResize = 'HEIGHT';
          const error = under.findChild((node) => node.name === 'error');
          if (error) {
            error.layoutSizingHorizontal = 'FILL';
            const message = error.findChild((node) => node.name === 'message');
            message.layoutSizingHorizontal = 'FILL';
            message.textAutoResize = 'HEIGHT';
          }
          // With no error, the count sits at the end of the line.
          under.primaryAxisAlignItems = error ? 'MIN' : 'MAX';
          let ring = box.findChild((child) => child.type === 'RECTANGLE' && child.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createRectangle();
              ring.name = 'focus ring';
              box.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            const out = thin + thick;
            ring.resize(box.width + 2 * out, box.height + 2 * out);
            ring.x = -out;
            ring.y = -out;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            ring.cornerRadius = resolved(variable('radius/control')) + out;
          }
          if (entry.state !== 'focus' && ring) ring.remove();
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
        },
      })),
      page,
      `${PAGE.docs.summary} Set the label and value, turn on what the field shows, and write rows, maxRows and placeholder in the handoff. state draws focus; invalid draws an error. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue);
    };
    const keys = {};
    for (const name of ['label', 'value', 'description', 'error', 'count']) keys[name] = ensure(name, 'TEXT', PAGE.sample[name]);
    for (const name of ['required', 'showDescription', 'showCount']) keys[name] = ensure(name, 'BOOLEAN', false);
    for (const component of set.children) {
      const at = (name) => component.findOne((node) => node.name === name);
      at('label').findChild((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      at('required').componentPropertyReferences = { visible: keys.required };
      component.findChild((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
      at('value').componentPropertyReferences = { characters: keys.value };
      at('count').componentPropertyReferences = { characters: keys.count, visible: keys.showCount };
      const message = at('message');
      if (message) message.componentPropertyReferences = { characters: keys.error };
      // Without an error, the line under the box is there only for the count.
      else at('under').componentPropertyReferences = { visible: keys.showCount };
    }
    arrangeRows(set, 0);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (state, invalid, disabled) => set.children.find((node) => node.name === fieldName({ state, invalid, disabled }));
    await find('default', false, false).setReactionsAsync([
      { trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: find('focus', false, false).id, navigation: 'CHANGE_TO', transition: null }] },
    ]);
    column1.push(
      await prototype(async (area) => {
        const form = figma.createAutoLayout('VERTICAL', { name: 'After the match' });
        form.fills = [];
        bind(form, ['itemSpacing'], 'space/stack/md');
        area.appendChild(form);
        for (const [invalid, properties] of [
          [false, { [keys.label]: 'Match notes', [keys.showDescription]: true }],
          [false, { [keys.label]: 'Message to the team', [keys.value]: 'Warm up at 9 on court 2. Bring the blue jerseys.', [keys.showDescription]: true, [keys.description]: 'Sent as a text.', [keys.showCount]: true, [keys.count]: '48 of 160 characters' }],
          [true, { [keys.label]: 'Note for the scorekeeper', [keys.value]: ' ', [keys.required]: true }],
        ]) {
          const field = find('default', invalid, false).createInstance();
          field.setProperties(properties);
          form.appendChild(field);
        }
      }),
    );
  }
  // #end

  // #kinds textfield
  // Text field: the label with its asterisk, the description, the box and the
  // error (0093). Texts linked to a property share their styling, so each is
  // unlinked while it is styled and linked again once every variant is built.
  if (PAGE.kind === 'textfield') {
    column1.push(await docs());
    const glyphSet = async (name) => setOn('Icon', `Icons/${name}`);
    const glyphs = await Promise.all(PAGE.glyphs.map(glyphSet));
    const glyphFor = (name) => glyphs[PAGE.glyphs.indexOf(name)].defaultVariant;
    const iconButtons = await setOn('Icon button', 'Icon button');
    const eye = iconButtons.children.find((node) => node.name === 'variant=tertiary, size=sm, state=default, disabled=false, loading=false');
    const thin = resolved(variable('border/width/thin'));
    const thick = resolved(variable('border/width/thick'));
    const fieldName = (entry) => `size=${entry.size}, state=${entry.state}, invalid=${entry.invalid}, disabled=${entry.disabled}`;
    const words = async (parent, name, characters, style, color) => {
      let node = parent.findChild((child) => child.type === 'TEXT' && child.name === name);
      if (!node) node = await text(characters, style, color, name);
      else node.componentPropertyReferences = {};
      await node.setTextStyleIdAsync(textStyle(style).id);
      node.fills = [paint(color)];
      return node;
    };
    const row = (parent, name, direction = 'HORIZONTAL') => {
      let frame = parent.findChild((child) => child.type === 'FRAME' && child.name === name);
      if (!frame) frame = figma.createAutoLayout(direction, { name });
      frame.fills = [];
      return frame;
    };
    const glyph = (parent, name, iconName, size, color) => {
      let mark = parent.findChild((child) => child.type === 'INSTANCE' && child.name === name);
      if (!mark) {
        mark = glyphFor(iconName).createInstance();
        mark.name = name;
      } else {
        // A hidden instance has no layers to reach: unlink and show it while it
        // is styled. Its properties hide it again once every variant is built.
        mark.componentPropertyReferences = {};
        mark.visible = true;
      }
      bind(mark, ['width', 'height'], `size/icon/${size}`);
      mark.findOne((node) => node.name === 'glyph').fills = [paint(color)];
      return mark;
    };
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map((entry) => ({
        name: fieldName(entry),
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'FIXED';
          component.resize(PAGE.width, component.height);
          bind(component, ['itemSpacing'], 'space/stack/xs');
          component.fills = [];
          component.clipsContent = false;
          const top = row(component, 'label');
          top.itemSpacing = 0;
          const label = await words(top, 'label', PAGE.sample.label, 'label/md', 'color/text/default');
          const star = await words(top, 'required', ' *', 'label/md', 'color/text/danger');
          [label, star].forEach((node, index) => top.insertChild(index, node));
          const description = await words(component, 'description', PAGE.sample.description, 'body/sm', 'color/text/muted');
          const box = row(component, 'box');
          box.counterAxisAlignItems = 'CENTER';
          box.clipsContent = false;
          bind(box, ['minHeight'], `size/control/${entry.size}`);
          bind(box, ['itemSpacing'], 'space/inline/sm');
          bind(box, ['paddingLeft', 'paddingRight'], entry.size === 'sm' ? 'space/inset/sm' : 'space/inset/md');
          box.paddingTop = 0;
          box.paddingBottom = 0;
          corners(box, 'radius/control');
          box.fills = [paint(entry.disabled ? 'color/background/disabled' : 'color/background/raised')];
          box.strokes = [paint(entry.disabled ? 'color/border/disabled' : entry.invalid ? 'color/border/danger' : 'color/border/strong')];
          box.strokeAlign = 'INSIDE';
          bind(box, ['strokeWeight'], entry.invalid ? 'border/width/thick' : 'border/width/thin');
          const muted = entry.disabled ? 'color/text/disabled' : 'color/text/muted';
          const start = glyph(box, 'iconStart', PAGE.iconStart, 'md', muted);
          const prefix = await words(box, 'prefix', PAGE.sample.prefix, 'body/md', muted);
          const value = await words(box, 'value', PAGE.sample.value, 'body/md', entry.disabled ? 'color/text/disabled' : 'color/text/default');
          const suffix = await words(box, 'suffix', PAGE.sample.suffix, 'body/md', muted);
          let button = box.findChild((child) => child.type === 'INSTANCE' && child.name === 'password');
          if (!button) {
            button = eye.createInstance();
            button.name = 'password';
          } else {
            button.componentPropertyReferences = {};
            button.visible = true;
          }
          button.setProperties({ [propertyKey(iconButtons, 'icon')]: glyphFor('show').id });
          const boxKept = [start, prefix, value, suffix, button];
          boxKept.forEach((node, index) => box.insertChild(index, node));
          value.layoutGrow = 1;
          value.textAutoResize = 'HEIGHT';
          value.textTruncation = 'ENDING';
          value.maxLines = 1;
          for (const extra of box.children.filter((node) => !boxKept.includes(node) && node.name !== 'focus ring')) extra.remove();
          const kept = [top, description, box];
          if (entry.invalid) {
            const error = row(component, 'error');
            bind(error, ['itemSpacing'], 'space/inline/xs');
            const mark = glyph(error, 'icon', 'error', 'sm', 'color/text/danger');
            const message = await words(error, 'message', PAGE.sample.error, 'body/sm', 'color/text/danger');
            [mark, message].forEach((node, index) => error.insertChild(index, node));
            for (const extra of error.children.filter((node) => node !== mark && node !== message)) extra.remove();
            kept.push(error);
          }
          kept.forEach((node, index) => component.insertChild(index, node));
          for (const node of kept.slice(1)) node.layoutSizingHorizontal = 'FILL';
          description.textAutoResize = 'HEIGHT';
          let ring = box.findChild((child) => child.type === 'RECTANGLE' && child.name === 'focus ring');
          if (entry.state === 'focus') {
            if (!ring) {
              ring = figma.createRectangle();
              ring.name = 'focus ring';
              box.appendChild(ring);
            }
            ring.layoutPositioning = 'ABSOLUTE';
            const out = thin + thick;
            ring.resize(box.width + 2 * out, box.height + 2 * out);
            ring.x = -out;
            ring.y = -out;
            ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
            ring.fills = [];
            ring.strokes = [paint('color/border/focus')];
            ring.strokeAlign = 'INSIDE';
            bind(ring, ['strokeWeight'], 'border/width/thick');
            ring.cornerRadius = resolved(variable('radius/control')) + out;
          }
          if (entry.state !== 'focus' && ring) ring.remove();
          for (const extra of component.children.filter((node) => !kept.includes(node))) extra.remove();
          const message = component.findOne((node) => node.name === 'message');
          if (message) {
            message.layoutSizingHorizontal = 'FILL';
            message.textAutoResize = 'HEIGHT';
          }
        },
      })),
      page,
      `${PAGE.docs.summary} Set the label and value, turn on what the field shows, and write type, autoComplete and placeholder in the handoff. state draws focus; invalid draws an error. ${PAGE.docs.link}`,
    );
    const ensure = (name, type, defaultValue, options) => {
      const key = propertyKey(set, name);
      if (key) {
        set.editComponentProperty(key, { defaultValue, ...(options ?? {}) });
        return key;
      }
      return set.addComponentProperty(name, type, defaultValue, options);
    };
    const keys = {};
    for (const name of ['label', 'value', 'description', 'error', 'prefix', 'suffix']) keys[name] = ensure(name, 'TEXT', PAGE.sample[name]);
    for (const name of ['required', 'showDescription', 'showIconStart', 'showPrefix', 'showSuffix', 'showPasswordButton']) keys[name] = ensure(name, 'BOOLEAN', false);
    keys.showLabel = ensure('showLabel', 'BOOLEAN', true);
    keys.iconStart = ensure('iconStart', 'INSTANCE_SWAP', glyphFor(PAGE.iconStart).id, { preferredValues: glyphs.map((glyph) => ({ type: 'COMPONENT_SET', key: glyph.key })) });
    for (const component of set.children) {
      const at = (name) => component.findOne((node) => node.name === name);
      const top = component.findChild((node) => node.name === 'label');
      top.componentPropertyReferences = { visible: keys.showLabel };
      top.findChild((node) => node.name === 'label').componentPropertyReferences = { characters: keys.label };
      at('required').componentPropertyReferences = { visible: keys.required };
      component.findChild((node) => node.name === 'description').componentPropertyReferences = { characters: keys.description, visible: keys.showDescription };
      at('value').componentPropertyReferences = { characters: keys.value };
      at('prefix').componentPropertyReferences = { characters: keys.prefix, visible: keys.showPrefix };
      at('suffix').componentPropertyReferences = { characters: keys.suffix, visible: keys.showSuffix };
      at('iconStart').componentPropertyReferences = { visible: keys.showIconStart, mainComponent: keys.iconStart };
      at('password').componentPropertyReferences = { visible: keys.showPasswordButton };
      const message = at('message');
      if (message) message.componentPropertyReferences = { characters: keys.error };
    }
    arrangeRows(set, 1);
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const find = (size, state, invalid, disabled) => set.children.find((node) => node.name === fieldName({ size, state, invalid, disabled }));
    await find('md', 'default', false, false).setReactionsAsync([
      { trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: find('md', 'focus', false, false).id, navigation: 'CHANGE_TO', transition: null }] },
    ]);
    column1.push(
      await prototype(async (area) => {
        const form = figma.createAutoLayout('VERTICAL', { name: 'Sign up a team' });
        form.fills = [];
        bind(form, ['itemSpacing'], 'space/stack/md');
        area.appendChild(form);
        for (const [invalid, properties] of [
          [false, { [keys.label]: 'Team name', [keys.value]: 'Lopez/Reyes', [keys.required]: true }],
          [true, { [keys.label]: 'Email', [keys.value]: 'lopez@', [keys.required]: true, [keys.error]: 'Enter an email address like name@example.com.' }],
          [false, { [keys.label]: 'Phone', [keys.value]: '555 0142', [keys.showDescription]: true, [keys.description]: 'We text you when your match is called.' }],
          [false, { [keys.label]: 'Password', [keys.value]: '•••••••••', [keys.showPasswordButton]: true }],
          [false, { [keys.label]: 'Entry fee', [keys.value]: '40', [keys.showPrefix]: true, [keys.showSuffix]: true, [keys.suffix]: 'per team' }],
        ]) {
          const field = find('md', 'default', invalid, false).createInstance();
          field.setProperties(properties);
          form.appendChild(field);
        }
      }),
    );
  }
  // #end

  // #kinds grid,text,heading,icon,stack,button,iconbutton,buttongroup,link,card,popover,textfield,textarea,select,combobox,datepicker,checkbox,radiogroup,switch,slider,searchfield,spinner,progressbar,badge,skeleton,alert,tooltip,toast,dialog,sheet,divider,avatar,tag,emptystate,accordion,list,tabs,menu,breadcrumbs,pagination,topappbar,sidenavigation,bottomnavigation,datatable
  let y = 0;
  for (const node of column1) {
    node.x = 0;
    node.y = y;
    y += node.height + 80;
  }
  propsFrame.x = Math.max(...column1.map((node) => node.width)) + 120;
  propsFrame.y = 0;

  const definitions = componentNode ? componentNode.componentPropertyDefinitions : {};
  return {
    page: PAGE.page,
    created,
    updated,
    removed,
    component: componentNode ? { id: componentNode.id, variants: componentNode.children.length, properties: Object.fromEntries(Object.entries(definitions).map(([key, definition]) => [key.split('#')[0], definition.variantOptions ?? definition.type])) } : null,
    frames: [...column1, propsFrame].map((node) => ({ id: node.id, name: node.name })),
  };
  // #end
}

// FNV-1a, to check inside Figma that the data arrived unchanged: the icon paths
// and docs text, where a typo would draw a wrong icon rather than fail. The code
// is not checked, because Figma reprints a script before it runs it.
export function checksum(text) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

// inFigma's code for one kind of page: the lines between "// #kinds" markers
// that list other kinds are left out, and so are the markers.
export function codeFor(kind) {
  const lines = inFigma.toString().replace(/^async function inFigma\(PAGE\)/, 'async function run(PAGE)').split(/\r?\n/);
  const kept = [];
  let keep = true;
  for (const line of lines) {
    const start = line.match(/^\s*\/\/ #kinds (.+)$/);
    if (start) keep = start[1].split(',').includes(kind);
    else if (/^\s*\/\/ #end$/.test(line)) keep = true;
    else if (keep) kept.push(line);
  }
  return kept.join('\n');
}

export function pageScript(page) {
  const data = JSON.stringify(page);
  // Where the data differs, the error names the part: a top-level key or an icon.
  const parts = Object.fromEntries(Object.entries(page).map(([key, value]) => [key, checksum(JSON.stringify(value))]));
  if (page.icons) parts.icons = Object.fromEntries(page.icons.map((entry) => [entry.name, checksum(JSON.stringify(entry))]));
  return [
    `// Generated by packages/core/figma/components.js from @squilp/core. Run it unchanged through the official Figma MCP (0072).`,
    `// It stops before changing anything if its data differs from what was generated.`,
    `const PAGE = ${data};`,
    `const CHECK = { all: '${checksum(data)}', parts: ${JSON.stringify(parts)} };`,
    codeFor(page.kind),
    checksum.toString(),
    "if (checksum(JSON.stringify(PAGE)) !== CHECK.all) {",
    "  const part = (key, value) => (typeof CHECK.parts[key] === 'string' ? checksum(JSON.stringify(value)) !== CHECK.parts[key] : false);",
    "  const changed = Object.keys(PAGE).filter((key) => key !== 'icons' && part(key, PAGE[key]));",
    "  if (PAGE.icons) for (const entry of PAGE.icons) if (checksum(JSON.stringify(entry)) !== CHECK.parts.icons[entry.name]) changed.push('icon ' + entry.name);",
    "  throw new Error('The data in this script changed after it was generated (' + (changed.join(', ') || 'its keys') + '): run packages/core/figma/dist/' + PAGE.name + '.js unchanged');",
    "}",
    'return await run(PAGE);',
    '',
  ].join('\n');
}

export async function loadInputs() {
  const dir = new URL('../metadata/components/', import.meta.url);
  const metadata = {};
  for (const file of ['accordion', 'alert', 'avatar', 'badge', 'bottom-navigation', 'breadcrumbs', 'button', 'button-group', 'grid', 'heading', 'icon', 'icon-button', 'link', 'card', 'checkbox', 'combobox', 'data-table', 'date-picker', 'dialog', 'divider', 'empty-state', 'list', 'menu', 'pagination', 'popover', 'progress-bar', 'radio-group', 'search-field', 'select', 'sheet', 'side-navigation', 'skeleton', 'slider', 'spinner', 'stack', 'switch', 'tabs', 'tag', 'text', 'text-area', 'text-field', 'toast', 'tooltip', 'top-app-bar']) {
    const entry = JSON.parse(readFileSync(new URL(`${file}.json`, dir), 'utf8'));
    metadata[entry.code] = entry;
  }
  const lists = await import('../dist/index.js');
  // The Figma library and the packages share one version (0021).
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  return { metadata, icons: await buildIcons(), lists, version };
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const out = fileURLToPath(new URL('./dist/', import.meta.url));
  mkdirSync(out, { recursive: true });
  const all = pages(await loadInputs());
  for (const page of all) writeFileSync(join(out, `${page.name}.js`), pageScript(page));
  console.log(`Wrote figma/dist/ for ${all.map((page) => page.name).join(', ')}. Run them in that order.`);
}
