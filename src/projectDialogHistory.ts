const projectKey = 'portfolioProjectDialog';

export function createProjectDialogHistory(history: Pick<History, 'state' | 'pushState' | 'back'>, onChange: (projectId: string | null) => void) {
  let closing = false;
  const currentProject = (): string | null => {
    const id = history.state?.[projectKey];
    return typeof id === 'string' ? id : null;
  };

  return {
    open(projectId: string) {
      if (currentProject() !== projectId) {
        history.pushState({ ...history.state, [projectKey]: projectId }, '');
      }
      onChange(projectId);
    },
    close() {
      if (!currentProject()) {
        onChange(null);
      } else if (!closing) {
        closing = true;
        history.back();
      }
    },
    sync() {
      closing = false;
      onChange(currentProject());
    },
  };
}
