/**
 * Système de sons pour les interactions utilisateur
 * 
 * Utilise l'API Web Audio pour générer des sons sans fichiers externes.
 * Les sons sont légers et ne nécessitent pas de téléchargement.
 */

type SoundType = 
  | 'click'           // Clic sur un bouton
  | 'success'         // Action réussie
  | 'error'           // Erreur
  | 'notification'    // Notification
  | 'submit'          // Soumission de formulaire
  | 'delete'          // Suppression
  | 'open'            // Ouverture de menu/modal
  | 'close'           // Fermeture de menu/modal
  | 'validate'        // Validation d'incident
  | 'deny'            // Infirmation d'incident

interface SoundOptions {
  volume?: number // Volume entre 0 et 1 (défaut: 0.3)
  enabled?: boolean // Activer/désactiver les sons (défaut: true)
}

class SoundManager {
  private audioContext: AudioContext | null = null
  private enabled: boolean = true
  private volume: number = 0.3

  constructor() {
    // Initialiser l'audio context seulement si nécessaire
    if (typeof window !== 'undefined') {
      try {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      } catch (e) {
        console.warn('Web Audio API non supportée:', e)
      }
    }
  }

  /**
   * Activer ou désactiver les sons
   */
  setEnabled(enabled: boolean) {
    this.enabled = enabled
    // Sauvegarder la préférence dans localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('soundsEnabled', String(enabled))
    }
  }

  /**
   * Vérifier si les sons sont activés
   */
  isEnabled(): boolean {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('soundsEnabled')
      if (saved !== null) {
        this.enabled = saved === 'true'
      }
    }
    return this.enabled
  }

  /**
   * Définir le volume
   */
  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume))
    if (typeof window !== 'undefined') {
      localStorage.setItem('soundsVolume', String(this.volume))
    }
  }

  /**
   * Obtenir le volume
   */
  getVolume(): number {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('soundsVolume')
      if (saved !== null) {
        this.volume = parseFloat(saved)
      }
    }
    return this.volume
  }

  /**
   * Jouer un son
   */
  play(type: SoundType, options: SoundOptions = {}) {
    if (!this.isEnabled() || !this.audioContext) {
      return
    }

    const volume = options.volume ?? this.getVolume()
    const enabled = options.enabled ?? true

    if (!enabled) {
      return
    }

    // Reprendre l'audio context si suspendu (nécessaire après interaction utilisateur)
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume()
    }

    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    // Configuration selon le type de son
    switch (type) {
      case 'click':
        oscillator.frequency.value = 800
        oscillator.type = 'sine'
        gainNode.gain.setValueAtTime(volume * 0.2, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)
        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.1)
        break

      case 'success':
        oscillator.frequency.value = 600
        oscillator.type = 'sine'
        gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime)
        oscillator.start(this.audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.15)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15)
        oscillator.stop(this.audioContext.currentTime + 0.15)
        break

      case 'error':
        oscillator.frequency.value = 300
        oscillator.type = 'sawtooth'
        gainNode.gain.setValueAtTime(volume * 0.4, this.audioContext.currentTime)
        oscillator.start(this.audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.2)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2)
        oscillator.stop(this.audioContext.currentTime + 0.2)
        break

      case 'notification':
        oscillator.frequency.value = 1000
        oscillator.type = 'sine'
        gainNode.gain.setValueAtTime(volume * 0.25, this.audioContext.currentTime)
        oscillator.start(this.audioContext.currentTime)
        gainNode.gain.setValueAtTime(volume * 0.25, this.audioContext.currentTime + 0.05)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)
        oscillator.stop(this.audioContext.currentTime + 0.1)
        // Deuxième bip
        setTimeout(() => {
          if (!this.audioContext) return
          const osc2 = this.audioContext.createOscillator()
          const gain2 = this.audioContext.createGain()
          osc2.connect(gain2)
          gain2.connect(this.audioContext.destination)
          osc2.frequency.value = 1200
          osc2.type = 'sine'
          gain2.gain.setValueAtTime(volume * 0.25, this.audioContext.currentTime)
          osc2.start(this.audioContext.currentTime)
          gain2.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)
          osc2.stop(this.audioContext.currentTime + 0.1)
        }, 100)
        break

      case 'submit':
        oscillator.frequency.value = 500
        oscillator.type = 'sine'
        gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime)
        oscillator.start(this.audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(700, this.audioContext.currentTime + 0.1)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)
        oscillator.stop(this.audioContext.currentTime + 0.1)
        break

      case 'delete':
        oscillator.frequency.value = 400
        oscillator.type = 'sawtooth'
        gainNode.gain.setValueAtTime(volume * 0.35, this.audioContext.currentTime)
        oscillator.start(this.audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.15)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15)
        oscillator.stop(this.audioContext.currentTime + 0.15)
        break

      case 'open':
        oscillator.frequency.value = 600
        oscillator.type = 'sine'
        gainNode.gain.setValueAtTime(volume * 0.25, this.audioContext.currentTime)
        oscillator.start(this.audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.1)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)
        oscillator.stop(this.audioContext.currentTime + 0.1)
        break

      case 'close':
        oscillator.frequency.value = 800
        oscillator.type = 'sine'
        gainNode.gain.setValueAtTime(volume * 0.25, this.audioContext.currentTime)
        oscillator.start(this.audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.1)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)
        oscillator.stop(this.audioContext.currentTime + 0.1)
        break

      case 'validate':
        // Son de confirmation (accord majeur)
        oscillator.frequency.value = 523.25 // Do
        oscillator.type = 'sine'
        gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime)
        oscillator.start(this.audioContext.currentTime)
        
        // Ajouter Mi et Sol pour un accord
        setTimeout(() => {
          if (!this.audioContext) return
          const osc2 = this.audioContext.createOscillator()
          const gain2 = this.audioContext.createGain()
          osc2.connect(gain2)
          gain2.connect(this.audioContext.destination)
          osc2.frequency.value = 659.25 // Mi
          osc2.type = 'sine'
          gain2.gain.setValueAtTime(volume * 0.2, this.audioContext.currentTime)
          osc2.start(this.audioContext.currentTime)
          gain2.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15)
          osc2.stop(this.audioContext.currentTime + 0.15)
        }, 50)
        
        setTimeout(() => {
          if (!this.audioContext) return
          const osc3 = this.audioContext.createOscillator()
          const gain3 = this.audioContext.createGain()
          osc3.connect(gain3)
          gain3.connect(this.audioContext.destination)
          osc3.frequency.value = 783.99 // Sol
          osc3.type = 'sine'
          gain3.gain.setValueAtTime(volume * 0.2, this.audioContext.currentTime)
          osc3.start(this.audioContext.currentTime)
          gain3.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15)
          osc3.stop(this.audioContext.currentTime + 0.15)
        }, 100)
        
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15)
        oscillator.stop(this.audioContext.currentTime + 0.15)
        break

      case 'deny':
        oscillator.frequency.value = 300
        oscillator.type = 'sawtooth'
        gainNode.gain.setValueAtTime(volume * 0.35, this.audioContext.currentTime)
        oscillator.start(this.audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.2)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2)
        oscillator.stop(this.audioContext.currentTime + 0.2)
        break
    }
  }
}

// Instance singleton
const soundManager = new SoundManager()

// Initialiser les préférences depuis localStorage
if (typeof window !== 'undefined') {
  soundManager.isEnabled()
  soundManager.getVolume()
}

/**
 * Hook pour utiliser les sons dans les composants React
 */
export function useSound() {
  return {
    play: (type: SoundType, options?: SoundOptions) => soundManager.play(type, options),
    setEnabled: (enabled: boolean) => soundManager.setEnabled(enabled),
    isEnabled: () => soundManager.isEnabled(),
    setVolume: (volume: number) => soundManager.setVolume(volume),
    getVolume: () => soundManager.getVolume(),
  }
}

/**
 * Fonctions utilitaires pour jouer des sons directement
 */
export const playSound = {
  click: (options?: SoundOptions) => soundManager.play('click', options),
  success: (options?: SoundOptions) => soundManager.play('success', options),
  error: (options?: SoundOptions) => soundManager.play('error', options),
  notification: (options?: SoundOptions) => soundManager.play('notification', options),
  submit: (options?: SoundOptions) => soundManager.play('submit', options),
  delete: (options?: SoundOptions) => soundManager.play('delete', options),
  open: (options?: SoundOptions) => soundManager.play('open', options),
  close: (options?: SoundOptions) => soundManager.play('close', options),
  validate: (options?: SoundOptions) => soundManager.play('validate', options),
  deny: (options?: SoundOptions) => soundManager.play('deny', options),
}

export default soundManager

