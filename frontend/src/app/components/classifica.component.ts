import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Giocatore } from '../models/game.model';

interface VoceClassifica {
  nome: string;
  punti: number;
  posizione: number;
}

@Component({
  selector: 'app-classifica',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="classifica">
      <div class="trofeo">🏆</div>
      <h2>Classifica finale</h2>

      <div class="podio">
        <div class="gradino" *ngFor="let voce of podio" [ngClass]="'posto-' + voce.posizione">
          <span class="medaglia">{{ medaglie[voce.posizione - 1] }}</span>
          <span class="nome">{{ voce.nome }}</span>
          <span class="punti">{{ voce.punti }}</span>
          <div class="base">{{ voce.posizione }}°</div>
        </div>
      </div>

      <ol class="altri" *ngIf="altri.length">
        <li *ngFor="let voce of altri">
          <span class="posizione">{{ voce.posizione }}°</span>
          <span class="nome">{{ voce.nome }}</span>
          <span class="punti">{{ voce.punti }}</span>
        </li>
      </ol>
    </div>
  `,
  styles: [`
    .classifica {
      padding: 28px 16px 20px;
      border-radius: 20px;
      background: linear-gradient(160deg, #2b1a5e 0%, #5b3a9e 100%);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
      color: white;
      text-align: center;
    }

    .trofeo {
      font-size: 4em;
      line-height: 1;
      animation: rimbalzo 2s ease-in-out infinite;
    }

    h2 {
      margin: 10px 0 28px;
      color: #ffd700;
      font-size: 2em;
      text-transform: uppercase;
      letter-spacing: 2px;
    }

    .podio {
      display: flex;
      justify-content: center;
      align-items: flex-end;
      gap: 8px;
    }

    .gradino {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 1;
      max-width: 200px;
      min-width: 0;
      animation: sali 600ms ease-out both;

      /* Il primo classificato sta al centro */
      &:nth-child(1) { order: 2; animation-delay: 400ms; }
      &:nth-child(2) { order: 1; animation-delay: 200ms; }
      &:nth-child(3) { order: 3; }
    }

    .medaglia {
      font-size: 2.6em;
    }

    .nome {
      max-width: 100%;
      font-weight: bold;
      font-size: 1.2em;
      overflow-wrap: anywhere;
    }

    .punti {
      font-weight: 800;
      font-size: 1.6em;
      font-variant-numeric: tabular-nums;
    }

    .base {
      width: 100%;
      margin-top: 8px;
      padding-top: 10px;
      border-radius: 12px 12px 0 0;
      color: rgba(0, 0, 0, 0.55);
      font-size: 1.8em;
      font-weight: 800;
    }

    .posto-1 {
      .base { height: 140px; background: linear-gradient(180deg, #ffe566 0%, #e6a800 100%); }
      .punti { color: #ffd700; font-size: 2em; }
    }

    .posto-2 .base { height: 100px; background: linear-gradient(180deg, #f2f4f7 0%, #a9b2bf 100%); }
    .posto-3 .base { height: 70px; background: linear-gradient(180deg, #f0b27a 0%, #b56a2d 100%); }

    .altri {
      list-style: none;
      max-width: 616px;
      margin: 16px auto 0;

      li {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 8px;
        padding: 10px 16px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.12);
        text-align: left;
      }

      .nome {
        flex: 1;
        min-width: 0;
      }

      .punti {
        font-size: 1.3em;
      }
    }

    @keyframes rimbalzo {
      50% { transform: translateY(-8px); }
    }

    @keyframes sali {
      from {
        opacity: 0;
        transform: translateY(40px);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .trofeo,
      .gradino {
        animation: none;
      }
    }
  `]
})
export class ClassificaComponent implements OnChanges {
  @Input() giocatori: Giocatore[] = [];

  readonly medaglie = ['🥇', '🥈', '🥉'];
  podio: VoceClassifica[] = [];
  altri: VoceClassifica[] = [];

  ngOnChanges(): void {
    const ordinati = [...this.giocatori].sort((a, b) => b.puntiTotale - a.puntiTotale);
    // A parità di punti stessa posizione
    const classifica = ordinati.map(g => ({
      nome: g.nome,
      punti: g.puntiTotale,
      posizione: ordinati.findIndex(altro => altro.puntiTotale === g.puntiTotale) + 1
    }));
    this.podio = classifica.slice(0, 3);
    this.altri = classifica.slice(3);
  }
}
