
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

declare var particlesJS: any;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  private readonly backendUrl = 'http://localhost:3000';

  imageData: any;
  translatedText = '';
  isLoading = true;
  errorMessage = '';
  translationError = '';

  constructor(private http: HttpClient) {}

  get backgroundImageStyle(): string | null {
    return this.imageData?.media_type === 'image' && this.imageData?.url
      ? `url("${this.imageData.url}")`
      : null;
  }

  ngOnInit(): void {
    this.fetchImageData();
    this.initializeParticles();
  }

  fetchImageData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<any>(`${this.backendUrl}/nasa-image`).subscribe({
      next: (response: any) => {
        this.imageData = response;
        this.isLoading = false;
        this.translateText();
      },
      error: (error: any) => {
        console.error('AppComponent: Errore durante la richiesta immagine NASA:', error);
        this.errorMessage = 'Impossibile caricare l\'immagine del giorno dalla NASA.';
        this.isLoading = false;
      }
    });
  }

  translateText(): void {
    if (!this.imageData || !this.imageData.explanation) {
      console.error('Image data is missing.');
      return;
    }

    this.translationError = '';
    this.http.post<any>(`${this.backendUrl}/translate`, {
      text: this.imageData.explanation,
      target_lang: 'IT'
    }).subscribe({
      next: (response: any) => {
        if (response && response.translations && response.translations.length > 0) {
          this.translatedText = response.translations[0].text;
        } else {
          console.error('Translation response is invalid:', response);
          this.translationError = 'Traduzione non disponibile.';
        }
      },
      error: (error: any) => {
        console.error('Error translating text:', error);
        this.translationError = 'Errore durante la traduzione del testo.';
      }
    });
  }



  initializeParticles(): void {
    // Configurazione di base per particles.js
    const particlesConfig = {
      particles: {
        number: {
          value: 80,
          density: {
            enable: true,
            value_area: 800
          }
        },
        color: {
          value: '#ffffff'
        },
        shape: {
          type: 'circle',
          stroke: {
            width: 0,
            color: '#000000'
          },
          polygon: {
            nb_sides: 5
          },
          image: {
            src: 'img/github.svg',
            width: 100,
            height: 100
          }
        },
        opacity: {
          value: 0.5,
          random: false,
          anim: {
            enable: false,
            speed: 1,
            opacity_min: 0.1,
            sync: false
          }
        },
        size: {
          value: 3,
          random: true,
          anim: {
            enable: false,
            speed: 40,
            size_min: 0.1,
            sync: false
          }
        },
        line_linked: {
          enable: true,
          distance: 150,
          color: '#ffffff',
          opacity: 0.4,
          width: 1
        },
        move: {
          enable: true,
          speed: 6,
          direction: 'none',
          random: false,
          straight: false,
          out_mode: 'out',
          bounce: false,
          attract: {
            enable: false,
            rotateX: 600,
            rotateY: 1200
          }
        }
      },
      interactivity: {
        detect_on: 'canvas',
        events: {
          onhover: {
            enable: true,
            mode: 'repulse'
          },
          onclick: {
            enable: true,
            mode: 'push'
          },
          resize: true
        },
        modes: {
          grab: {
            distance: 400,
            line_linked: {
              opacity: 1
            }
          },
          bubble: {
            distance: 400,
            size: 40,
            duration: 2,
            opacity: 8,
            speed: 3
          },
          repulse: {
            distance: 200
          },
          push: {
            particles_nb: 4
          },
          remove: {
            particles_nb: 2
          }
        }
      },
      retina_detect: true
    };

    // Inizializza particles.js con la configurazione se disponibile
    if (typeof particlesJS === 'function') {
      particlesJS('particles-js', particlesConfig);
    }
  }
}
