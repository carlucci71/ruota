import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Giocatore } from '../models/game.model';

@Component({
  selector: 'app-azioni',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="azioni-section">
      <div class="action-group" *ngIf="canPlay && ((fase === 'GIRA' && isAutoSingolaChiamata) || (fase === 'TENTA' && tentaTimerAttivo))">
        <div class="flex-column">
          <h2  *ngIf="giocatori && giocatori.length > 0 && 
            fase === 'GIRA' && isAutoSingolaChiamata && timerAttivo">
            PRENOTATI PER DARE LA SOLUZIONE
          </h2>
          <div class="players-list" *ngIf="giocatori && giocatori.length > 0 && 
          fase === 'GIRA' && isAutoSingolaChiamata && timerAttivo">
            <span class="player-card" *ngFor="let giocatore of giocatoriPrenotabili">
              <button class="btn-danger btn-small" (click)="provaSoluzioneAutoChiamata(giocatore.nome)">
                {{ giocatore.nome }}
              </button>
            </span>
          </div>

          <button 
            class="btn-primary btn-large" 
            *ngIf="fase === 'GIRA' && isAutoSingolaChiamata && !timerAttivo"
            [disabled]="!puoAgire"
            (click)="startTimer()">
            ▶️ RIPRENDI TIMER
          </button>
              <div *ngIf="fase === 'TENTA' && tentaTimerAttivo">
    <div class="tenta-timer" *ngIf="fase === 'TENTA' && tentaTimerAttivo">
      <div class="tenta-countdown-text">
        ⏳ {{ tentaCountdown }}s per dare la soluzione!
      </div>
      <button class="btn-warning btn-small" (click)="daiSoluzione()" [disabled]="!puoAgire">
        💡 DO LA SOLUZIONE
      </button>
    </div>
      </div>
      </div>
      </div>
      <div class="solution-row" *ngIf="canPlay && puoAgire && !tentaTimerAttivo && !timerAttivo && (!isUltimoTurno && (fase === 'GIRA' || tipoManche === 'DOPO_CAMPANELLA') || fase === 'TENTA') && (!isAutoSingolaChiamata || (giocatorePrenotato && giocatorePrenotato !== '--'))">
        <div class="flex-row">
          <input 
            type="text" 
            [(ngModel)]="soluzione" 
            [disabled]="!puoAgire"
            placeholder="Scrivi la soluzione completa">
          <button 
            class="btn-success btn-success" 
            (click)="tentaSoluzione()"
            [disabled]="!puoAgire || !soluzione || (fase === 'TENTA' && !tentaTimerAttivo && tentaCountdown === 0)">
            🎯 RISOLVI
          </button>
        </div>
      </div>

      <div class="action-group" *ngIf="canPlay && fase === 'GIRA' && puoAgire && !isAutoSingolaChiamata && tipoManche !== 'DOPO_CAMPANELLA'">
        <h3>Gira la Ruota</h3>
        <div class="flex-row">
          <button 
            class="btn-primary btn-large" 
            [disabled]="!puoAgire"
            (click)="gira()">
            🎰 GIRA LA RUOTA
          </button>
        </div>
        <div class="spin-result" *ngIf="ultimoSpicchio">
          <strong>Risultato:</strong> 
          <span class="spicchio-value">{{ ultimoSpicchio }}</span>
        </div>
      </div>

      <div class="spin-result standalone-spin-result" *ngIf="ultimoSpicchio && !(canPlay && fase === 'GIRA' && puoAgire && !isAutoSingolaChiamata && tipoManche !== 'DOPO_CAMPANELLA')">
        <strong>Risultato:</strong>
        <span class="spicchio-value">{{ ultimoSpicchio }}</span>
      </div>

      <div class="action-group" *ngIf="canPlay && isFase('PARLA') && puoAgire && !isAutoSingolaChiamata">
        <h3>Chiama Consonante</h3>
        <div class="vowels-grid">
          <button 
            *ngFor="let c of consonanti"
            class="btn-warning vowel-btn" 
            [disabled]="!puoAgire"
            (click)="chiamaConsonante(c)">
            {{ c }}
          </button>
        </div>
      </div>

      <div class="action-group" *ngIf="canPlay && (fase === 'GIRA' || (isUltimoTurno && fase === 'PARLA')) && puoAgire && !isAutoSingolaChiamata">
        <h3>Compra Vocale</h3>
        <div class="vowels-grid">
          <button 
            *ngFor="let v of vocali"
            class="btn-warning vowel-btn" 
            [disabled]="!puoAgire"
            (click)="compraVocale(v)">
            {{ v }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .azioni-section {
      margin-bottom: 30px;
    }

    .action-group {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 12px;
      margin-bottom: 20px;
      border: 2px solid #e9ecef;

      h3 {
        color: #495057;
        font-size: 1.1em;
        margin-bottom: 15px;
        text-align: left;
      }
    }

    .flex-row {
      display: flex;
      gap: 10px;
      align-items: center;
      
      input {
        flex: 1;
      }
    }

    .solution-row {
      padding-top: 12px;
      margin-bottom: 20px;
    }

    .flex-column {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .players-list {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    .btn-large {
      font-size: 1.2em;
      padding: 15px 30px;
      width: 100%;
    }

    .vowels-grid {
      display: grid;
      grid-template-columns: repeat(21, 1fr);
      gap: 8px;
    }

    .vowel-btn {
      font-size: 0.8em;
      padding: 5px;
      aspect-ratio: 1;
    }

    .spin-result {
      margin-top: 15px;
      padding: 15px;
      background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
      border-radius: 10px;
      text-align: center;
      font-size: 1.3em;
      animation: pulse 0.5s ease;
      
      .spicchio-value {
        color: #d63031;
        font-weight: bold;
        font-size: 1.4em;
        margin-left: 10px;
      }
    }

    .tenta-timer {
      margin-bottom: 10px;
      padding: 10px 15px;
      background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
      border-radius: 10px;
      text-align: center;
      font-weight: bold;
      font-size: 1.1em;
      color: #d63031;

      .tenta-countdown-text {
        margin-bottom: 6px;
      }

      button {
        display: block;
        margin: 0 auto;
      }
    }

    @keyframes pulse {
      0% { transform: scale(0.95); }
      50% { transform: scale(1.05); }
      100% { transform: scale(1); }
    }

    @media (max-width: 768px) {
      .vowels-grid {
        grid-template-columns: repeat(9, 1fr);
      }
    }
  `]
})
export class AzioniComponent {
  @Input() giocatori: Giocatore[] = [];
  @Input() fase?: string;
  @Input() canPlay = false;
  @Input() ultimoSpicchio?: string | number;
  @Input() tipoManche?: string;
  @Input() categoriaManche?: string;
  @Input() giocatorePrenotato?: string;
  @Input() timerAttivo = false;
  @Input() isAutoSingolaChiamata = false;
  @Input() tentaCountdown?: number;
  @Input() tentaTimerAttivo = false;
  /** Il giocatore associato a questo browser (nessuno = modalità regia). */
  @Input() giocatoreConnesso?: string;
  @Input() puoAgire = true;

  @Output() onGira = new EventEmitter<void>();
  @Output() onConsonante = new EventEmitter<string>();
  @Output() onVocale = new EventEmitter<string>();
  @Output() onSoluzione = new EventEmitter<string>();
  @Output() onStopTimer = new EventEmitter<void>();
  @Output() onStartTimer = new EventEmitter<void>();
  @Output() onPrenota = new EventEmitter<string>();
  @Output() onDaiSoluzione = new EventEmitter<void>();

  soluzione = '';
  vocali = ['A', 'E', 'I', 'O', 'U'];
  consonanti = ['B', 'C', 'D', 'F', 'G', 'H', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'Z', 'J', 'K', 'W', 'X', 'Y'];

  /** Con un giocatore connesso ci si può prenotare solo per lui. */
  get giocatoriPrenotabili(): Giocatore[] {
    if (!this.giocatoreConnesso) {
      return this.giocatori;
    }
    return this.giocatori.filter(g => g.nome.toUpperCase() === this.giocatoreConnesso!.toUpperCase());
  }

  get isUltimoTurno(): boolean {
    return this.categoriaManche === 'ULTIMO_TURNO';
  }

  isFase(fase: string): boolean {
    return this.fase === fase;
  }

  gira(): void {
    this.onGira.emit();
  }

  chiamaConsonante(consonante: string): void {
    /*
    if (this.consonante && this.isConsonante(this.consonante)) {
      this.onConsonante.emit(this.consonante);
      this.consonante = '';
    }
      */
    this.onConsonante.emit(consonante);
  }

  compraVocale(vocale: string): void {
    //if (confirm(`Vuoi comprare la vocale ${vocale}? (Costa 500 punti)`)) 
    {
      this.onVocale.emit(vocale);
    }
  }

  tentaSoluzione(): void {
    if (this.soluzione) {
      this.onSoluzione.emit(this.soluzione);
      this.soluzione = '';
      this.startTimer();
    }
  }

  stopTimer(): void {
    this.onStopTimer.emit();
  }

  startTimer(): void {
    this.onStartTimer.emit();
  }

  provaSoluzioneAutoChiamata(nome: string): void {
    this.stopTimer();
    this.onPrenota.emit(nome);
  }

  daiSoluzione(): void {
    this.onDaiSoluzione.emit();
  }

}
