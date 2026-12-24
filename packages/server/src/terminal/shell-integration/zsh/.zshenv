typeset -g CORSO_SHELL_INTEGRATION_DIR="${${(%):-%N}:A:h}"

if [[ -n "${CORSO_ZSH_ZDOTDIR-}" ]]; then
  export ZDOTDIR="${CORSO_ZSH_ZDOTDIR}"
else
  unset ZDOTDIR
fi

if [[ -n "${ZDOTDIR-}" ]]; then
  if [[ -f "${ZDOTDIR}/.zshenv" ]]; then
    source "${ZDOTDIR}/.zshenv"
  fi
elif [[ -f "${HOME}/.zshenv" ]]; then
  source "${HOME}/.zshenv"
fi

source "${CORSO_SHELL_INTEGRATION_DIR}/corso-integration.zsh"
