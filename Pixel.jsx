import React from 'react'
const patterns = [
  `
      aa
     abba
    abbbba
   abbbbbba
  abbbbbbbba
 abbbbbbbbbba
abbbbbbbbbbbba
 ccbbbbbbaadd
 ccccbbaadddd
 cccccaaddddd
 cccccadddddd
  ccccaddddd
    ccaddd
      ad
`,
  `
   aaaaaa
  aaaaaaaa
     aaaaa
 aaaaaaaaa d
aaaaaaaaaa dd
aaaaa      dd
aaaa  ddddddd
aaa  dddddddd
 aa dddddddd
    ddddd
    dddddd
     dddd
`,
  `
   aaaaaaaa
 aabbbbbbbbaa
abbbbbbbbbbbba
caaabbbbbbaaac
cccaaaaaaaacdc
 acccccccccdc
c aaaaaaaaaa c
cccaaaaaaaacdc
 acccccccccdc
c aaaaaaaaaa c
cccaaaaaaaacdc
 ccccccccccdc
   cccccccc
`,
  `
 aaaaaaaaaaaa
 abbbbbbbbbba
 abaaabbbbbba
 abbaaabbbbba
 abbaaaabb bba
 abbaaabbbbba
 abaaabbdddba
 abbbbbbbbbba
 acccccccccca
 aaaaaaaaaaaa
     cccc
   aaaaaaaa
`,
  `
     aaaa
    abbbba
    abccba
     adda
      dd
      dd
  dddddddddd
  d        d
 aaaa    aaaa
abbbba  abbbba
abccba  abccba
 adda    adda
`,
  `
      aa
     abba
    abbbba
    abccba
    abccba
   aabbbbaa
  adabbbbad a
 ad aaaaaa da
 a  ddddd d a
    a ab a
      cd
      c
`,
  `
       aa
      aba
     aba
    abba
   abbba
  abbbbbbaaaa
 aaaaaabbbaa
     abbba
     abba
    abba
    aba
    aa
`,
  `
     aaa
    abbbbaa
   abbbbbbaa
  abbbbbbbba
 abbbbbbbbaa
 ababbbbbbaa
 aabbbbbbaaa
  abbbbbba
   acbbcca
   accccca
    aaaaa
`,
]
const colors = ['#60f4c4', '#76afff', '#b497ff', '#ffb777', '#ff8db0', '#6de5fc', '#c8a2ff', '#ffd275']
export function Pixel({ n = 0, size = 38 }) {
  const color = colors[n]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      shapeRendering="crispEdges"
      style={{ color, filter: 'drop-shadow(0 2px 8px ' + color + '30)' }}
      aria-hidden="true"
    >
      {patterns[n]
        .split('\n')
        .slice(1)
        .map((row, y) =>
          [...row].map((c, x) =>
            c === ' ' ? null : (
              <rect
                key={x}
                x={x}
                y={y}
                width="1"
                height="1"
                fill={n === 1 && c === 'd' ? '#ffda69' : c === 'a' && n !== 1 ? '#d7fff2' : color}
                opacity={n === 1 ? 1 : { a: 1, b: 0.87, c: 0.58, d: 0.42 }[c]}
              />
            ),
          ),
        )}
    </svg>
  )
}
export { colors }
