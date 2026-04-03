import { Component, Prop, h } from '@stencil/core';

export interface ProfessorConfig {
  hook: {
    init: Function;
  };
}

@Component({
  tag: 'ma-professor',
  styleUrl: 'professor.css',
  shadow: true
})
export class Professor {
  /**
   * The configuration
   */
  @Prop() public config: ProfessorConfig;

  /**
   * Called every time the component is connected to the DOM. When the component
   * is first connected, this method is called before componentWillLoad.
   *
   * It's important to note that this method can be called more than once,
   * everytime, the element is attached or moved in the DOM.
   *
   * It's a good practice to use this hook.
   *
   * @example
   * const el = document.createElement('my-cmp');
   * document.body.appendChild(el);
   * // connectedCallback() called
   * el.remove();
   * document.body.appendChild(el);
   * // connectedCallback() called
   *
   * @category Component Lifecycle
   *
   * @stencil @customelementsspec
   */
  connectedCallback() {
    console.log('connected');
  }

  /**
   * Called every time the component is disconnected from the DOM, ie, it call
   * be dispatched more than once, DO not confuse with a "onDestroy" kind of event.
   *
   * @example
   * const el = document.createElement('my-cmp');
   * document.body.appendChild(el);
   * el.remove();
   * // disconnectedCallback() called
   * document.body.appendChild(el);
   * el.remove();
   * // disconnectedCallback() called
   *
   * @category Component Lifecycle
   *
   * @stencil @customelementsspec
   */
  disconnectedCallback() {}

  /**
   * Called once just after the component is first connected to the DOM. A
   * promise can be returned, that can be used to wait for the first render.
   *
   * @example
   * const el = document.createElement('my-cmp');
   * document.body.appendChild(el);
   * // connectedCallback() called
   * // componentWillLoad() called (first time)
   * el.remove();
   * document.body.appendChild(el);
   * // connectedCallback() called again, but `componentWillLoad` is not.
   *
   * @category Component Lifecycle
   *
   * @stencil
   */
  componentWillLoad() {}

  /**
   * Called once just after the component fully loaded and the first render()
   * occurs.
   *
   * @category Component Lifecycle
   *
   * @stencil
   */
  componentDidLoad() {}

  /**
   * Called before every render(). A promise can be returned, that can be used to
   * wait for the upcoming render.
   *
   * @category Component Lifecycle
   *
   * @stencil
   */
  componentWillRender() {}

  render() {
    return <div>Hello, World! I'm</div>;
  }
}
