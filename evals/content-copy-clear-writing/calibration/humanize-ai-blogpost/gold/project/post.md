# Why we moved our builds to self-hosted runners

By last August our hosted CI bill was $14,200 a month, and the median build of the main monorepo took 23 minutes. At peak hours, engineers also waited in the queue for a runner.

## The migration

We moved CI to self-hosted runners on the Kubernetes cluster we already run, and put non-release builds on spot instances. Cache invalidation and secret management gave us the most trouble. As our platform lead Dana Okafor put it, "The first two weeks were mostly us rediscovering everything the hosted service had been quietly doing for us."

## Results

Monthly CI spend dropped to $5,900, a 58% reduction. Median build time fell to 11 minutes. Flaky-infrastructure failures went from roughly 30 a week to 4.

## What it costs us

We now own runner upgrades and on-call for the build fleet.
