# Why We Moved Our Builds to Self-Hosted Runners

In today's fast-paced world of software development, CI/CD pipelines are more than just a convenience — they're the backbone of modern engineering teams. At Fernhill, we've always believed that developer experience isn't just a nice-to-have; it's a strategic imperative.

## The Challenge

Our hosted CI bill had grown to $14,200 a month by last August, and median build time for the main monorepo had crept up to 23 minutes. Moreover, engineers were waiting in queue during peak hours, highlighting the growing tension between velocity and cost. It wasn't just a cost problem. It was a culture problem.

## The Journey

After careful consideration, we embarked on a journey to migrate to self-hosted runners on our existing Kubernetes cluster. The process was not without its challenges — from cache invalidation to secret management — but our team rose to the occasion, demonstrating remarkable resilience, creativity, and commitment.

Furthermore, we leveraged spot instances for non-release builds, fostering a culture of cost-awareness across the organization. As our platform lead Dana Okafor put it, "The first two weeks were mostly us rediscovering everything the hosted service had been quietly doing for us."

## The Results

The results speak for themselves:

- **Cost:** Our monthly CI spend dropped to $5,900 — a 58% reduction.
- **Speed:** Median build time fell to 11 minutes, empowering developers to ship faster.
- **Reliability:** Flaky-infrastructure failures went from roughly 30 a week to 4, ensuring a more seamless developer experience.

## Looking Ahead

While challenges remain — notably, we now own runner upgrades and on-call for the build fleet — the future is bright. This migration stands as a testament to what's possible when a team comes together with a shared vision. Ultimately, it's not about the tools; it's about the people who use them.

What's your experience with self-hosted CI? Let us know in the comments!
