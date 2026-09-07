import './css/style.css'
import stateSource from './js/state.js?raw'
import viewsSource from './js/views.js?raw'
import comandaSource from './js/comanda.js?raw'
import appSource from './js/app.js?raw'

const runApplication = new Function(
    `${stateSource}\n${viewsSource}\n${comandaSource}\n${appSource}`,
)

runApplication()
