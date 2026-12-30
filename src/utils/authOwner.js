const authVideoOwner =  (req, _, file) => {
    if(req.user._id.toString() === file.owner.toString()) {
        return true
    }
    return false
}

export {authVideoOwner}