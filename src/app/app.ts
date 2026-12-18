import { Component, computed, inject, signal } from '@angular/core';
import { ExcuseService } from './shared/excuse';
import { ExcuseResponse } from './shared/excuse.model';


@Component({
  imports: [],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})


export class App {
  private ExcuseService = inject(ExcuseService);

  targets = ['Teacher', 'Boss', 'Friend', 'Mom', 'Date'];
  tones = ['Dramatic', 'Overly Formal', 'Chaotic Gen-Z', 'Fake Tech Nerd'];

  //forming states as signals
  target = signal('Teacher');
  situation = signal('I am 20 minutes late');
  unhingedLevel = signal(5);
  tone = signal('Dramatic');

  //Ai response state
  result = signal<ExcuseResponse | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);  
  copied = signal(false);

  //computed badge that reacts to the slider
  unhingedLabel = computed(() => {
    const level = this.unhingedLevel(); 
    if (level <= 3) return '😇 Polite & Believable'
    if (level <= 6) return '🤨 Quirky but Risky'
    if (level <= 8) return '🔥 Pushing Your Luck'
    return '🤡 Completely Delusional'

  });

  generateExcuse(tweak?: 'more_unhinged' | 'safer') {
    this.loading.set(true);
    this.error.set(null);
    this.copied.set(false);

    this.ExcuseService
    .generate ({
      target: this.target(),
      situation: this.situation(),
      unhingedLevel: this.unhingedLevel(),
      tone: this.tone(),
      previousExcuse: tweak ? this.result()?.excuse : undefined, tweak,
    })

    .subscribe({
      next: (response) => {
        this.result.set(response);
        this.loading.set(false);
      },

      error: () => {
        this.error.set('The Excuse Agent panicked (maybe a 503 spike). Hit Generate again!!');
        this.loading.set(false);
      },
    });
  }

  async copyExcuse() {
    const text = this.result()?.excuse;
    if(!text) return;
    await navigator.clipboard.writeText(text);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000)
  }




}
