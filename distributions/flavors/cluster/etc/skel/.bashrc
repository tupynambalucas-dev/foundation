# tupynambalucas-cluster minimal Bash configuration (/etc/skel/.bashrc)

# Return immediately for non-interactive shells
case $- in
  *i*) ;;
  *) return ;;
esac

# History hygiene
HISTCONTROL=ignoreboth
HISTSIZE=10000
HISTFILESIZE=20000
shopt -s histappend checkwinsize

# Clean ops prompt
PS1='\[\033[01;36m\][cluster]\[\033[00m\] \[\033[01;32m\]\u@\h\[\033[00m\]:\[\033[01;34m\]\w\[\033[00m\]\$ '

# Common aliases
alias ll='ls -alFh --color=auto'
alias la='ls -A --color=auto'
alias l='ls -CF --color=auto'
alias grep='grep --color=auto'
alias k='kubectl'

# Programmable bash completion
if [ -r /usr/share/bash-completion/bash_completion ]; then
  # shellcheck source=/dev/null
  source /usr/share/bash-completion/bash_completion
fi

# Kubernetes & container CLI completions
if command -v kubectl >/dev/null 2>&1; then
  # shellcheck source=/dev/null
  source <(kubectl completion bash)
  complete -o default -F __start_kubectl k
fi
if command -v helm >/dev/null 2>&1; then
  # shellcheck source=/dev/null
  source <(helm completion bash)
fi
if command -v k3d >/dev/null 2>&1; then
  # shellcheck source=/dev/null
  source <(k3d completion bash)
fi
