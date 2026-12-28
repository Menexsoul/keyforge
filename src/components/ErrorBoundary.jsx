import { Component } from 'react'

/**
 * Filet de sécurité : si un composant enfant plante, on affiche `fallback`
 * au lieu de laisser React vider toute la page.
 * React n'offre cette fonction qu'aux composants de classe.
 */
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
