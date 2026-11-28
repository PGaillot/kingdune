import { Second } from "./config";

const INITIAL_VALUE: Second = 0


/**
 * ### Un temps d'attente entre deux actions. 
 * #### "*Prennez le temps de réspirer ...*"
 * Un cooldown simple qui fait ce qu'on lui demande : Démarer, se mettre à jours et tant que 
 * la durée définit n'est pas atteinte, il peux etre relancé ou pas.
 */
export class Cooldown {

    private timeCompleted: Second;

    /** 
     * @param duration la dure totale du cooldow 
     * @param startReady par defaut à `true` : savoir si il demare pret ou pas. Ouai tout est dans le titre.
     */
    constructor(private readonly duration: Second, startReady: boolean = true) {
        this.timeCompleted = startReady ? this.duration : INITIAL_VALUE;
    }

    /** Met à jour le cooldown, ne fait rien si le temps de déjà écoulé. */
    public update(deltaSeconds: Second): void {
        if (!this.isReady) this.timeCompleted += deltaSeconds;
    }
    /** Permet de demarer le cooldown, ne fait rien si le timer tourne déjà */
    public start(): void {
        if (this.isReady) this.timeCompleted = INITIAL_VALUE;
    }

    /** Permet de mettre le cooldown à zéro, peu importe si il tournait ou pas */
    public restart(): void {
        this.timeCompleted = INITIAL_VALUE;
    }


    /** C'est maintenant ? On peux ? Retoune `true` si c'est le bon moment. */
    public get isReady(): boolean {
        return this.timeCompleted >= this.duration;
    }

    /** Si vous vous demandez il reste combien de temps ? la reponse est ici. */
    public get timeLeft(): Second {
        return this.duration - this.timeCompleted;
    }

    /** La reponse à la question : depuis combien te temps ca tourne déjà ? __Le temps se fige quand il est atteint__. */
    public get timeElapsed(): Second {
        return this.timeCompleted;
    }
}