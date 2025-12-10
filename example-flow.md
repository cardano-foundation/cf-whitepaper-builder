flowchart TD
%% Nodes
Start([Open Landing Page])

    %% Branch 1: New Draft
    StartNew[Start new draft]
    OpenBlank([Open app with blank draft])
    ShowTerms[Show terms & disclaimer and general warnings etc.]
    UserAccepts{User accepts}
    OpenBase[Opens base data input]
    UserInputs{User inputs base data}
    NextPage[Next page: Actual whitepaper form]
    UserCompletes{User completes form}

    %% Branch 2: Import
    ImportDraft[Import draft file]
    OpenDraft([Open app with draft])

    %% Completion Branches
    FinishDraft[Finish draft]
    ChooseFormat{User chooses format: XHTML w/ XBRL, JSON, PDF, Word?}
    ExportFinal([Export file & download])

    SaveDraft[Save draft]
    ExportDraft([Export draft file & download])

    %% Connections
    Start --> StartNew
    Start --> ImportDraft

    ImportDraft --> OpenDraft

    StartNew --> OpenBlank
    OpenBlank --> ShowTerms
    ShowTerms --> UserAccepts
    UserAccepts --> OpenBase
    OpenBase --> UserInputs
    UserInputs --> NextPage
    NextPage --> UserCompletes

    UserCompletes --> FinishDraft
    UserCompletes --> SaveDraft

    FinishDraft --> ChooseFormat
    ChooseFormat --> ExportFinal

    SaveDraft --> ExportDraft

    %% Loop back connection (Dotted line in original image)
    ExportDraft -.-> ImportDraft
