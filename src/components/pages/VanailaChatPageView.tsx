'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { productLinks, servicePricesMillion } from '@/config/offers';

import { CopyCommand } from './CopyCommand';

import './vanailachat.css';

const sourceLink = productLinks.vanailachat.replace('/releases/latest', '');

const routes = [
  {
    label: 'On my own computer',
    messages: 'Stay on your computer',
    fee: 'None',
    need: 'Ollama and one model, such as Llama, Qwen or Mistral',
    offline: 'Works, once the model is on your computer'
  },
  {
    label: 'With a cloud model',
    messages: 'Go to the AI provider you choose',
    fee: 'Set by the provider',
    need: 'Your own key for OpenAI, Claude or OpenRouter',
    offline: 'Does not work'
  },
  {
    label: 'A bit of both',
    messages: 'Leave your computer only when you pick a cloud model',
    fee: 'None for local models',
    need: 'Ollama, plus a key for each cloud provider',
    offline: 'Works with your local models'
  }
];

const terminalHint = 'Download it, open a terminal in the same folder and run this:';
const sourceHint = 'Download the source code from GitHub, open a terminal in its folder and run this:';

const systems = [
  {
    label: 'Ubuntu, Debian or Mint',
    title: 'Get the .deb file',
    text: terminalHint,
    command: 'sudo apt install ./vanaila-chat_*_amd64.deb',
    href: productLinks.vanailachat,
    cta: 'Download the .deb'
  },
  {
    label: 'Fedora or openSUSE',
    title: 'Get the .rpm file',
    text: terminalHint,
    command: 'sudo dnf install ./vanaila-chat-*.x86_64.rpm',
    href: productLinks.vanailachat,
    cta: 'Download the .rpm'
  },
  {
    label: 'Arch or Manjaro',
    title: 'Install it from the AUR',
    text: 'Nothing to download first. Open a terminal and run this:',
    command: 'yay -S vanaila-chat-bin',
    href: sourceLink,
    cta: 'Open the GitHub page'
  },
  {
    label: 'Another Linux',
    title: 'Get the AppImage',
    text: terminalHint,
    command: 'chmod +x *.AppImage && ./*.AppImage',
    href: productLinks.vanailachat,
    cta: 'Download the AppImage'
  },
  {
    label: 'Windows',
    title: 'Run the web version',
    text: sourceHint,
    command: 'start.bat',
    href: sourceLink,
    cta: 'Open the GitHub page'
  },
  {
    label: 'Mac',
    title: 'Run the web version',
    text: sourceHint,
    command: './start.sh',
    href: sourceLink,
    cta: 'Open the GitHub page'
  }
];

export function VanailaChatPageView() {
  const whatsApp = useWhatsApp();
  const [routeIndex, setRouteIndex] = useState(0);
  const [systemIndex, setSystemIndex] = useState(0);
  const route = routes[routeIndex];
  const system = systems[systemIndex];

  return (
    <main className="pg-vanailachat">
      <section className="b-hero" data-tone="ink" style={{ '--next': 'var(--b-paper)' } as React.CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1">AI that can stay on your computer.</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">Private by choice.</div>
            <p>Sort AI conversations by project and run free models without sending your work to the cloud.</p>
            <strong className="b-price">Free and open source</strong>
            <Action href={productLinks.vanailachat} track="VanailaChat hero">
              Download VanailaChat
            </Action>
          </div>
          <img
            className="b-screen"
            src="/vanailachat/workspace-chat.png"
            alt="A VanailaChat project with its conversations, memory, instructions and linked folder"
            width={1024}
            height={640}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-stack" data-tone="paper">
        <div className="b-two b-two--mid">
          <h2 className="b-h2--big">You decide where your words go.</h2>
          <p className="b-lead">Choose how you want to run it and see what that means for your privacy and your bill.</p>
        </div>
        <div className="b-card route" data-tone="white">
          <div className="b-pills" role="group" aria-label="Where should the AI run?">
            {routes.map(({ label }, index) => (
              <button
                key={label}
                type="button"
                className="b-pill"
                aria-pressed={index === routeIndex}
                onClick={() => setRouteIndex(index)}
              >
                {label}
              </button>
            ))}
          </div>
          <dl aria-live="polite">
            <div>
              <dt>Your messages</dt>
              <dd>{route.messages}</dd>
            </div>
            <div>
              <dt>Monthly fee</dt>
              <dd>{route.fee}</dd>
            </div>
            <div>
              <dt>You need</dt>
              <dd>{route.need}</dd>
            </div>
            <div>
              <dt>Without internet</dt>
              <dd>{route.offline}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="b-sec projects" data-tone="violet">
        <div className="b-two b-two--mid">
          <h2 className="b-h2--big">One client, one workspace.</h2>
          <p className="b-lead">
            Stop scrolling through a single long list of chats. Give each client or project its own space, and it remembers
            what you told it last time.
          </p>
        </div>
        <picture>
          <source media="(max-width: 740px)" srcSet="/vanailachat/workspaces-hub-phone.png" />
          <img
            src="/vanailachat/workspaces-hub.png"
            alt="VanailaChat workspaces list, each with its own chats and memory"
            loading="lazy"
            decoding="async"
          />
        </picture>
        <ul className="b-plain keeps">
          <li>
            <h3 className="b-h4">Its own chats</h3>
            <p>Client work and private questions stay apart.</p>
          </li>
          <li>
            <h3 className="b-h4">Its own instructions</h3>
            <p>Set the tone and rules once for each project.</p>
          </li>
          <li>
            <h3 className="b-h4">Its own memory</h3>
            <p>Useful context comes back when you need it.</p>
          </li>
        </ul>
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">It asks before it touches your code.</h2>
            <p className="b-lead">
              Link a project folder and let an AI agent help with the coding. You see each change and decide what stays.
            </p>
          </div>
          <ul className="b-ticks asks">
            <li>
              <strong>Approve every action.</strong> Say yes or no before the agent runs a tool.
            </li>
            <li>
              <strong>Read the changes line by line.</strong> Old and new code sit side by side.
            </li>
            <li>
              <strong>Lock it to read-only.</strong> Research a codebase with no accidental edits.
            </li>
            <li>
              <strong>Work on a safe branch.</strong> Make one in a click before you start.
            </li>
          </ul>
        </div>
      </section>

      <section className="b-sec" data-tone="mango" id="install">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">What does your computer run?</h2>
            <div className="b-pills" role="group" aria-label="Choose your system">
              {systems.map(({ label }, index) => (
                <button
                  key={label}
                  type="button"
                  className="b-pill"
                  aria-pressed={index === systemIndex}
                  onClick={() => setSystemIndex(index)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="b-card setup" data-tone="white">
            <div aria-live="polite">
              <h3 className="b-h3">{system.title}</h3>
              <p>{system.text}</p>
            </div>
            <CopyCommand key={system.label} command={system.command} className="b-btn b-btn--line">
              <Action href={system.href} track={`VanailaChat install: ${system.label}`}>
                {system.cta}
              </Action>
            </CopyCommand>
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="white">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2">Want private AI for your whole team?</h2>
            <p className="b-lead">
              Tell us what your people ask all day and which files they need. We&apos;ll build the tool around that, with a
              fixed quote before work starts.
            </p>
            <strong className="b-price">
              Custom tools from IDR {servicePricesMillion['service-custom-business-tools']} million
            </strong>
            <Action
              href={whatsApp('Hi Vanaila, we want a private AI tool for our team. We would use it for: ')}
              track="VanailaChat team version"
              className="b-btn b-btn--line"
            >
              Ask about a team version
            </Action>
          </div>
          <div className="b-faq">
            <details open>
              <summary>Does it work on Windows and Mac?</summary>
              <p>Yes, as a web app that you start from the source code. The installable desktop app is for Linux.</p>
            </details>
            <details>
              <summary>Which cloud models can I add?</summary>
              <p>
                OpenAI, Claude and the models on OpenRouter. Your messages then go to the provider you pick, on that
                provider&apos;s terms and prices.
              </p>
            </details>
            <details>
              <summary>Where are my chats saved?</summary>
              <p>On your own computer. If you add a cloud model, the messages you send it also go to that provider.</p>
            </details>
            <details>
              <summary>Can I check the code?</summary>
              <p>
                Yes. The{' '}
                <Action href={sourceLink} track="VanailaChat source code" className="b-link">
                  full source is on GitHub
                </Action>
                .
              </p>
            </details>
          </div>
        </div>
      </section>

      <Closing tone="plum" title="Keep the next question to yourself.">
        <Action href={productLinks.vanailachat} track="VanailaChat closing" className="b-btn b-btn--lg">
          Download VanailaChat
        </Action>
        <span>Free, from our GitHub page.</span>
      </Closing>
    </main>
  );
}
