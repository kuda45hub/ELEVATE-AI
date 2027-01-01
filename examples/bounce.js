import { actionShort } from '../styles/action-short/scene.js'
export const timeline = {
  duration: 15,
  events: {drop: 1.96, impact: 4.49, transfer: 8.12, launch: 8.52, replay: 11.64, bounce: 12.67}
}
timeline.captionMode='both'
timeline.captionLook={}
timeline.captions=[
    [0, 'Drop these together.'],[2.1, 'Watch the tennis ball.'],
    [4.25,'The basketball'], [5.05,'bounces back up.',true],
    [6.68,'The little ball'], [7.32,'is still falling.',true],
    [8.42,'So the big ball'],[9.21,'hits it from below.',true],[10.96,''],
    [11.64,'Watch this.'],[12.92,'See how high'],[13.69,'it goes?',true]
  ]
export default c => actionShort(c,timeline,{
  big: '#ec5120', small: '#c4ef28', floor: '#096fa0',

})
