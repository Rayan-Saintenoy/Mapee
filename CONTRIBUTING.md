# Contributing

## How to contribute

### Commit / Branch name convention

To contribute to this project you will need to respect some naming convention.

#### Branch

The name of your branch should include the task you will be working on and a
prefix that will explain the type of work you perform.

- `feat/` : Creation of a new feature.
- `fix/` : Branch that will fix an existing feature.
- `doc/` : For the creation of a documentation.

These three prefixes will lead to a branch name like that :

```lang-none
$ git switch -c feat/map-navigation
# or
$ git switch -c fix/user-login
```

#### Commit

The commit name, like the branch name,
will immediately inform reviewers of your work.

You must use one of these three tag to start your commit `Feat:`, `Fix:`, `Doc:`
following by a short description of the code you're pushing.

If you write your commit in an editor like **Vim** or **Nano**,
you can add two line breaks to more clearly describe your task.

It will look like that :

```lang-none
$ git commit

Feat: Map navigation

The user can now move freely on the map
```
