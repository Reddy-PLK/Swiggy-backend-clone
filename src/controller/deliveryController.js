const DeliveryPartner =
require("../models/deliveryPartner");

exports.createPartner = async (req, res) => {
    try {

        const partner = await DeliveryPartner.create(req.body);

        res.status(201).json({
            success: true,
            data: partner
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            error: error.message
        });

    }
};

exports.setStatus =
async (req,res)=>{

    try{

        const partner =
        await DeliveryPartner.findById(
            req.params.id
        );

        if(!partner){

            return res.status(404).json({
                success:false,
                message:
                "Partner not found"
            });
        }

        partner.isAvailable =
        req.body.isAvailable;

        await partner.save();

        res.status(200).json({
            success:true,
            data:partner
        });

    }
    catch(error){

        res.status(500).json({
            success:false,
            error:error.message
        });
    }
};