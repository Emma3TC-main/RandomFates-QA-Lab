export class Barrier {
  private arrived = 0;
  private releaseResolver!: () => void;
  private reachedResolver!: () => void;
  private readonly released = new Promise<void>((resolve) => { this.releaseResolver = resolve; });
  private readonly reached = new Promise<void>((resolve) => { this.reachedResolver = resolve; });

  constructor(private readonly target: number) {}

  async arrive(): Promise<void> {
    this.arrived += 1;
    if (this.arrived === this.target) this.reachedResolver();
    await this.released;
  }

  async waitUntilReached(): Promise<void> { await this.reached; }
  release(): void { this.releaseResolver(); }
  count(): number { return this.arrived; }
}

export class Gate {
  private enteredResolver!: () => void;
  private releaseResolver!: () => void;
  readonly entered = new Promise<void>((resolve) => { this.enteredResolver = resolve; });
  private readonly released = new Promise<void>((resolve) => { this.releaseResolver = resolve; });

  async hold(): Promise<void> {
    this.enteredResolver();
    await this.released;
  }

  release(): void { this.releaseResolver(); }
}
